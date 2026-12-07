"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

import { AdminFormField } from "@/components/admin/AdminFormField";
import { LittleButton } from "@/components/ui/LittleButton";
import { LittleCard } from "@/components/ui/LittleCard";
import { LittleSelect } from "@/components/ui/LittleInput";
import {
  getAudioEngine,
  loadVoicePrefs,
  saveVoicePrefs,
  useAudio,
  VOICE_STYLES,
  type VoicePrefs,
  type VoiceStyle,
  voiceQuality,
} from "@/lib/audio";
import { cn } from "@/lib/cn";

const SAMPLE = "Chào con! Mình cùng học nhé. Đâu là chữ A?";
const STYLES = Object.keys(VOICE_STYLES) as VoiceStyle[];

const qualityTag = (q: number) =>
  q === 3 ? " — tự nhiên" : q === 2 ? " — chất lượng cao" : "";

/**
 * Parent setting for the spoken voice (stored on this device). Lists the
 * Vietnamese voices this browser offers, best first, with a preview.
 */
export function VoiceSettings() {
  const { play } = useAudio();
  const [prefs, setPrefs] = useState<VoicePrefs>(() => loadVoicePrefs());
  const [voices, setVoices] = useState<
    { name: string; quality: number }[] | null
  >(null);

  useEffect(() => {
    let alive = true;
    void getAudioEngine()
      ?.listVoices("vi-VN")
      .then((list) => {
        if (alive)
          setVoices(
            list.map((v) => ({ name: v.name, quality: voiceQuality(v) })),
          );
      });
    return () => {
      alive = false;
    };
  }, []);

  const update = (next: VoicePrefs) => {
    setPrefs(next);
    saveVoicePrefs(next);
    getAudioEngine()?.setVoicePrefs(next);
  };

  const preview = () => {
    const audio = getAudioEngine();
    audio?.unlock(); // the click is a user gesture
    void play({ text: SAMPLE, lang: "vi-VN" });
  };

  const best = voices?.[0];

  return (
    <LittleCard padding="lg" className="flex flex-col gap-4">
      <div>
        <h2 className="text-h2">Giọng đọc</h2>
        <p className="text-body text-ink-muted">
          Giọng đọc lấy từ thiết bị này, nên mỗi máy có thể khác nhau. Lựa chọn
          được lưu trên thiết bị.
        </p>
      </div>

      {voices && voices.length === 0 ? (
        <p
          role="status"
          className="rounded-md bg-warning-50 p-3 text-body font-semibold text-warning-strong"
        >
          Thiết bị này chưa có giọng tiếng Việt. Xem hướng dẫn cài giọng bên
          dưới.
        </p>
      ) : (
        <AdminFormField
          label="Giọng"
          hint={best ? `Tự động sẽ dùng: ${best.name}` : undefined}
        >
          {(control) => (
            <LittleSelect
              id={control.id}
              aria-describedby={control["aria-describedby"]}
              value={prefs.voiceName ?? ""}
              disabled={!voices}
              onChange={(e) =>
                update({ ...prefs, voiceName: e.target.value || null })
              }
            >
              <option value="">Tự động chọn giọng hay nhất</option>
              {voices?.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name}
                  {qualityTag(v.quality)}
                </option>
              ))}
            </LittleSelect>
          )}
        </AdminFormField>
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-body-sm font-bold">Kiểu đọc</legend>
        <div
          className="grid grid-cols-1 gap-3 tablet:grid-cols-3"
          role="radiogroup"
        >
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={prefs.style === s}
              onClick={() => update({ ...prefs, style: s })}
              className={cn(
                "flex min-h-11 flex-col items-start gap-1 rounded-md border-2 p-3 text-left",
                prefs.style === s
                  ? "border-blue-strong bg-blue-50"
                  : "border-transparent bg-surface-muted hover:border-border-strong",
              )}
            >
              <span className="text-body font-bold">
                {VOICE_STYLES[s].label}
              </span>
              <span className="text-body-sm text-ink-muted">
                {VOICE_STYLES[s].description}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <LittleButton
          variant="secondary"
          iconStart={<Volume2 />}
          onClick={preview}
        >
          Nghe thử
        </LittleButton>
      </div>

      <details className="rounded-md bg-surface-muted p-4">
        <summary className="min-h-11 cursor-pointer content-center text-body font-bold">
          Muốn giọng hay hơn?
        </summary>
        <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-body">
          <li>
            <span className="font-bold">iPad / iPhone:</span> Cài đặt → Trợ năng
            → Nội dung được đọc → Giọng nói → Tiếng Việt, tải giọng có ghi “Nâng
            cao” (nếu có). Sau đó mở lại little và chọn giọng đó ở trên.
          </li>
          <li>
            <span className="font-bold">Máy tính:</span> trình duyệt Microsoft
            Edge có giọng tiếng Việt tự nhiên (HoaiMy, NamMinh); Chrome có giọng
            “Google Tiếng Việt”.
          </li>
        </ul>
      </details>
    </LittleCard>
  );
}
