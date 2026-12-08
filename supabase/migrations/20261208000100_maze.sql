-- little — Release 6 — mê cung (maze) questions
--
-- Additive only: a new question type value and CREATE OR REPLACE of two
-- grading helpers (same bodies as 20261207000100 plus a maze branch).
-- reveal_for is unchanged: like memory boards, a maze has no reveal.
-- Key shape: {"type":"maze","path":["0-0","0-1",...]}.
-- Public config: {"rows","cols","open","start","goal","startItem","goalItem"}.

alter type public.question_type add value if not exists 'maze';

create or replace function private.grade_response(
  p_question public.questions,
  p_answer jsonb,
  p_response jsonb,
  out valid boolean,
  out score numeric,
  out max_score numeric
)
language plpgsql
stable
set search_path = ''
as $$
declare
  v_type text := p_question.type::text;
  v_cfg jsonb := p_question.config;
  v_ids text[];
  v_left text[];
  v_right text[];
  v_n integer;
  v_blanks integer;
begin
  valid := false;
  score := 0;
  max_score := 1;
  if jsonb_typeof(p_response) is distinct from 'object' or (p_response ->> 'type') is distinct from v_type then
    return;
  end if;

  if v_type in ('single_choice', 'image_choice') then
    if jsonb_typeof(p_response -> 'optionId') is distinct from 'string' then return; end if;
    v_ids := private.text_array(v_cfg -> 'options', 'id');
    if not ((p_response ->> 'optionId') = any (v_ids)) then return; end if;
    valid := true;
    max_score := 1;
    score := case when (p_response ->> 'optionId') = (p_answer ->> 'optionId') then 1 else 0 end;

  elsif v_type = 'multi_select' then
    -- Every right option and nothing else. Partial credit = right picks
    -- minus wrong picks (>= 0); correct only when exact.
    if jsonb_typeof(p_response -> 'optionIds') is distinct from 'array' then return; end if;
    v_n := jsonb_array_length(p_response -> 'optionIds');
    v_ids := private.text_array(v_cfg -> 'options', 'id');
    if v_n < 1 or v_n > cardinality(v_ids) then return; end if;
    if exists (
      select 1 from jsonb_array_elements(p_response -> 'optionIds') e
      where jsonb_typeof(e) is distinct from 'string' or not ((e #>> '{}') = any (v_ids))
    ) then return; end if;
    if (select count(distinct e #>> '{}') from jsonb_array_elements(p_response -> 'optionIds') e) <> v_n then
      return;
    end if;
    valid := true;
    max_score := jsonb_array_length(p_answer -> 'optionIds');
    score := greatest(0, (
      select count(*) filter (where p_answer -> 'optionIds' ? (e #>> '{}'))
           - count(*) filter (where not (p_answer -> 'optionIds' ? (e #>> '{}')))
      from jsonb_array_elements(p_response -> 'optionIds') e
    ));

  elsif v_type in ('matching', 'memory') then
    if jsonb_typeof(p_response -> 'pairs') is distinct from 'array' then return; end if;
    v_n := jsonb_array_length(p_response -> 'pairs');
    if v_n < 1 or v_n > 20 then return; end if;
    if exists (
      select 1 from jsonb_array_elements(p_response -> 'pairs') e
      where case
        when jsonb_typeof(e) = 'array' and jsonb_array_length(e) = 2 then
          jsonb_typeof(e -> 0) is distinct from 'string' or jsonb_typeof(e -> 1) is distinct from 'string'
        else true
      end
    ) then return; end if;

    if v_type = 'matching' then
      v_left := private.text_array(v_cfg -> 'left', 'id');
      v_right := private.text_array(v_cfg -> 'right', 'id');
      if exists (
        select 1 from jsonb_array_elements(p_response -> 'pairs') e
        where not ((e ->> 0) = any (v_left)) or not ((e ->> 1) = any (v_right))
      ) then return; end if;
      -- each left and each right used at most once
      if (select count(distinct e ->> 0) from jsonb_array_elements(p_response -> 'pairs') e) <> v_n
        or (select count(distinct e ->> 1) from jsonb_array_elements(p_response -> 'pairs') e) <> v_n
      then return; end if;
      valid := true;
      max_score := jsonb_array_length(p_answer -> 'pairs');
      score := (
        select count(*) from jsonb_array_elements(p_response -> 'pairs') e
        where exists (
          select 1 from jsonb_array_elements(p_answer -> 'pairs') k
          where (k ->> 0) = (e ->> 0) and (k ->> 1) = (e ->> 1)
        )
      );
    else
      -- memory: the finished board. Every card used exactly once; each pair
      -- must be a real pair from the PRIVATE key (client score is ignored).
      v_ids := private.text_array(v_cfg -> 'cards', 'id');
      if exists (
        select 1 from jsonb_array_elements(p_response -> 'pairs') e
        where not ((e ->> 0) = any (v_ids)) or not ((e ->> 1) = any (v_ids))
      ) then return; end if;
      if (
        select count(distinct c) from (
          select e ->> 0 as c from jsonb_array_elements(p_response -> 'pairs') e
          union all
          select e ->> 1 from jsonb_array_elements(p_response -> 'pairs') e
        ) x
      ) <> v_n * 2 then return; end if;
      if p_response ? 'moves' and (
        jsonb_typeof(p_response -> 'moves') is distinct from 'number'
        or (p_response ->> 'moves')::numeric not between 0 and 500
      ) then return; end if;
      valid := true;
      max_score := jsonb_array_length(p_answer -> 'pairs');
      score := (
        select count(*) from jsonb_array_elements(p_response -> 'pairs') e
        where exists (
          select 1 from jsonb_array_elements(p_answer -> 'pairs') k
          where ((k ->> 0) = (e ->> 0) and (k ->> 1) = (e ->> 1))
             or ((k ->> 0) = (e ->> 1) and (k ->> 1) = (e ->> 0))
        )
      );
    end if;

  elsif v_type = 'ordering' then
    if jsonb_typeof(p_response -> 'order') is distinct from 'array' then return; end if;
    v_ids := private.text_array(v_cfg -> 'items', 'id');
    v_n := jsonb_array_length(p_response -> 'order');
    if v_n <> cardinality(v_ids) then return; end if;
    if exists (
      select 1 from jsonb_array_elements(p_response -> 'order') e
      where jsonb_typeof(e) is distinct from 'string' or not ((e #>> '{}') = any (v_ids))
    ) then return; end if;
    if (select count(distinct e #>> '{}') from jsonb_array_elements(p_response -> 'order') e) <> v_n then
      return;
    end if;
    valid := true;
    max_score := jsonb_array_length(p_answer -> 'order');
    score := (
      select count(*) from jsonb_array_elements(p_response -> 'order') with ordinality r(v, i)
      join jsonb_array_elements(p_answer -> 'order') with ordinality k(v, i) on k.i = r.i
      where (k.v #>> '{}') = (r.v #>> '{}')
    );

  elsif v_type = 'maze' then
    -- A perfect maze has exactly one path: the walked path must equal it.
    if jsonb_typeof(p_response -> 'path') is distinct from 'array' then return; end if;
    v_n := jsonb_array_length(p_response -> 'path');
    if v_n < 2 or v_n > coalesce((v_cfg ->> 'rows')::integer * (v_cfg ->> 'cols')::integer, 0) then
      return;
    end if;
    if exists (
      select 1 from jsonb_array_elements(p_response -> 'path') e
      where jsonb_typeof(e) is distinct from 'string' or (e #>> '{}') !~ '^[0-9]{1,2}-[0-9]{1,2}$'
    ) then return; end if;
    valid := true;
    max_score := 1;
    score := case when (p_response -> 'path') = (p_answer -> 'path') then 1 else 0 end;

  elsif v_type = 'pattern' then
    if jsonb_typeof(p_response -> 'fills') is distinct from 'array' then return; end if;
    v_ids := private.text_array(v_cfg -> 'palette', 'id');
    select count(*) into v_blanks from jsonb_array_elements(v_cfg -> 'sequence') e where jsonb_typeof(e) = 'null';
    if jsonb_array_length(p_response -> 'fills') <> v_blanks then return; end if;
    if exists (
      select 1 from jsonb_array_elements(p_response -> 'fills') e
      where jsonb_typeof(e) is distinct from 'string' or not ((e #>> '{}') = any (v_ids))
    ) then return; end if;
    valid := true;
    max_score := jsonb_array_length(p_answer -> 'fills');
    score := (
      select count(*) from jsonb_array_elements(p_response -> 'fills') with ordinality r(v, i)
      join jsonb_array_elements(p_answer -> 'fills') with ordinality k(v, i) on k.i = r.i
      where (k.v #>> '{}') = (r.v #>> '{}')
    );
  end if;

  if max_score <= 0 then
    valid := false;
  end if;
end;
$$;


create or replace function private.question_key_problem(p_question_id uuid)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  v_q public.questions;
  v_k private.question_answer_keys;
  v_resp jsonb;
  v_g record;
begin
  select * into v_q from public.questions where id = p_question_id;
  if not found then return 'question_missing'; end if;
  select * into v_k from private.question_answer_keys where question_id = p_question_id;
  if not found then return 'key_missing'; end if;

  v_resp := case
    when v_q.type in ('single_choice', 'image_choice') and v_k.answer ->> 'type' = 'choice' then
      jsonb_build_object('type', v_q.type, 'optionId', v_k.answer -> 'optionId')
    when v_q.type::text = 'multi_select' and v_k.answer ->> 'type' = 'multi' then
      jsonb_build_object('type', 'multi_select', 'optionIds', v_k.answer -> 'optionIds')
    when v_q.type = 'matching' and v_k.answer ->> 'type' = 'matching' then
      jsonb_build_object('type', 'matching', 'pairs', v_k.answer -> 'pairs')
    when v_q.type = 'memory' and v_k.answer ->> 'type' = 'memory' then
      jsonb_build_object('type', 'memory', 'pairs', v_k.answer -> 'pairs')
    when v_q.type = 'ordering' and v_k.answer ->> 'type' = 'ordering' then
      jsonb_build_object('type', 'ordering', 'order', v_k.answer -> 'order')
    when v_q.type::text = 'maze' and v_k.answer ->> 'type' = 'maze' then
      jsonb_build_object('type', 'maze', 'path', v_k.answer -> 'path')
    when v_q.type = 'pattern' and v_k.answer ->> 'type' = 'pattern' then
      jsonb_build_object('type', 'pattern', 'fills', v_k.answer -> 'fills')
  end;
  if v_resp is null then return 'key_type_mismatch'; end if;

  select * into v_g from private.grade_response(v_q, v_k.answer, v_resp);
  if not v_g.valid or v_g.score <> v_g.max_score then return 'key_inconsistent'; end if;
  if v_q.type = 'matching'
    and v_g.max_score <> jsonb_array_length(v_q.config -> 'left') then return 'key_incomplete'; end if;
  if v_q.type = 'memory'
    and v_g.max_score * 2 <> jsonb_array_length(v_q.config -> 'cards') then return 'key_incomplete'; end if;
  if v_k.hint_eliminate is not null and (
    v_q.type not in ('single_choice', 'image_choice')
    or v_k.hint_eliminate = v_k.answer ->> 'optionId'
    or not (v_k.hint_eliminate = any (private.text_array(v_q.config -> 'options', 'id')))
  ) then return 'hint_invalid'; end if;
  return null;
end;
$$;


revoke all on function private.grade_response(public.questions, jsonb, jsonb) from public, anon, authenticated;
revoke all on function private.question_key_problem(uuid) from public, anon, authenticated;
