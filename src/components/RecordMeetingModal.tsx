import { useEffect, useRef, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import type { Priority } from '../types';

interface RecordMeetingModalProps {
  open: boolean;
  onClose: () => void;
  initialTitle?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

function formatTimer(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function RecordMeetingModal({
  open,
  onClose,
  initialTitle,
}: RecordMeetingModalProps) {
  const { addMeeting, showFeedbackBanner } = useWorkspace();
  const [title, setTitle] = useState(initialTitle || 'Diskusi Proyek Mingguan');
  const [transcript, setTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [hasAudioCapture, setHasAudioCapture] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [statusText, setStatusText] = useState('Siap merekam suara meeting');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    if (open && initialTitle) {
      setTitle(initialTitle);
    }
  }, [open, initialTitle]);

  const stopRecording = async (): Promise<Blob | null> => {
    setIsRecording(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      const stoppedBlob = await new Promise<Blob | null>((resolve) => {
        recorder.onstop = () => {
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob =
            audioChunksRef.current.length > 0
              ? new Blob(audioChunksRef.current, { type: mimeType })
              : null;
          audioBlobRef.current = blob;
          resolve(blob);
        };
        try {
          recorder.stop();
        } catch {
          resolve(null);
        }
      });
      mediaRecorderRef.current = null;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      setStatusText('Rekaman selesai • Siap diubah ke teks & kesimpulan AI');
      return stoppedBlob;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setStatusText('Rekaman dijeda • Siap diproses AI');
    return audioBlobRef.current;
  };

  useEffect(() => {
    if (!open && isRecording) {
      void stopRecording();
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const startRecording = async () => {
    setErrorMsg('');
    audioChunksRef.current = [];
    audioBlobRef.current = null;
    setHasAudioCapture(false);
    setIsRecording(true);
    setSecondsElapsed(0);
    setStatusText('Merekam audio rapat secara langsung...');

    timerRef.current = window.setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    // 1. Capture real microphone audio via MediaRecorder for Gemini Audio Transcription
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
            setHasAudioCapture(true);
          }
        };
        recorder.start(500);
        mediaRecorderRef.current = recorder;
      } catch {
        setStatusText(
          'Akses mikrofon tidak tersedia • Gunakan ketik manual atau Simulasi Suara',
        );
      }
    }

    // 2. Also start SpeechRecognition for live visual preview if supported
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'id-ID';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (event) => {
          let finalText = '';
          for (let i = 0; i < event.results.length; i++) {
            finalText += `${event.results[i][0].transcript} `;
          }
          setTranscript(finalText.trim());
        };
        rec.onerror = () => {
          // MediaRecorder continues capturing audio even if SpeechRecognition errors
        };
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // Ignore SpeechRecognition startup error
      }
    }
  };

  const handleSummarize = async () => {
    const capturedBlob = isRecording ? await stopRecording() : audioBlobRef.current;
    const cleanTitle = title.trim() || 'Rekaman Meeting Baru';
    const cleanTranscript = transcript.trim();

    if ((!capturedBlob || capturedBlob.size === 0) && !cleanTranscript) {
      setErrorMsg(
        'Rekam suara rapat terlebih dahulu atau isi catatan percakapan agar AI dapat membuat transkrip dan kesimpulan.',
      );
      return;
    }

    setProcessing(true);
    setErrorMsg('');
    try {
      let finalTranscript = cleanTranscript;
      let summary = '';
      let actionItems: { title: string; priority: Priority }[] = [];
      let fileMeta =
        secondsElapsed > 0 ? `Rekaman Mic • ${formatTimer(secondsElapsed)}` : 'Catatan Teks';

      if (capturedBlob && capturedBlob.size > 0) {
        const formData = new FormData();
        formData.append('title', cleanTitle);
        formData.append('audio', capturedBlob, 'meeting-recording.webm');

        const response = await fetch('/api/ai/transcribe-meeting', {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || 'Gagal mentranskripsi rekaman audio dengan AI.');
        }
        finalTranscript = data.transcript || cleanTranscript;
        summary = data.summary;
        actionItems = Array.isArray(data.actionItems) ? data.actionItems : [];
        fileMeta = `Audio Mic • ${formatTimer(Math.max(1, secondsElapsed))}`;
      } else {
        const response = await fetch('/api/ai/summarize-transcript', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: cleanTitle, transcript: cleanTranscript }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || 'Gagal merangkum transkrip meeting.');
        }
        summary = data.summary;
        actionItems = Array.isArray(data.actionItems) ? data.actionItems : [];
      }

      await addMeeting({
        title: cleanTitle,
        timestampLabel: 'Baru saja • Hasil AI Meeting',
        fileMeta,
        summary,
        transcript: finalTranscript,
        actionItems,
        defaultExpanded: true,
      });

      setTranscript('');
      setSecondsElapsed(0);
      setHasAudioCapture(false);
      audioChunksRef.current = [];
      audioBlobRef.current = null;
      setStatusText('Siap merekam suara meeting');
      onClose();
      showFeedbackBanner(
        `Hasil meeting "${cleanTitle}" (teks transkrip & kesimpulan AI) sudah ditampilkan di layar.`,
        'success',
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghubungi layanan AI.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-dark-surface/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !processing) {
          if (isRecording) void stopRecording();
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[22px] text-light-error dark:text-dark-error"
              aria-hidden="true"
            >
              mic
            </span>
            <h2
              id="record-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Rekam Meeting (Audio ke Teks &amp; Kesimpulan AI)
            </h2>
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={() => {
              if (isRecording) void stopRecording();
              onClose();
            }}
            aria-label="Tutup panel rekam meeting"
            className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Judul Meeting
            </span>
            <input
              type="text"
              value={title}
              disabled={processing}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </label>

          {/* Status Rekaman & Timer */}
          <div className="flex items-center justify-between gap-gutter-sm p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span
                className={`w-3 h-3 rounded-full ${
                  isRecording
                    ? 'bg-light-error dark:bg-dark-error animate-pulse'
                    : hasAudioCapture
                      ? 'bg-light-success dark:bg-dark-success'
                      : 'bg-light-outline dark:bg-dark-outline'
                }`}
                aria-hidden="true"
              />
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                {statusText}
              </span>
            </div>
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formatTimer(secondsElapsed)}
            </span>
          </div>

          {/* Pratinjau Transkrip / Catatan */}
          <label className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Pratinjau Teks Percakapan
              </span>
              <button
                type="button"
                disabled={processing}
                onClick={() =>
                  setTranscript(
                    'Raka: Teman-teman, pastikan proposal klien baru dikirim hari Jumat. Tolong Budi siapkan rincian biaya sebelum Kamis sore dan jadwalkan panggilan konfirmasi dengan tim keuangan.',
                  )
                }
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                Simulasi Suara
              </button>
            </div>
            <textarea
              rows={5}
              value={transcript}
              disabled={processing}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Tekan Mulai Rekam untuk merekam suara rapat, atau ketik/tempel percakapan meeting di sini agar AI membuat transkrip dan kesimpulannya..."
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </label>

          {errorMsg && (
            <p className="p-gutter-sm rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm">
              {errorMsg}
            </p>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              disabled={processing}
              onClick={() => (isRecording ? void stopRecording() : void startRecording())}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-lg cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isRecording ? 'stop_circle' : 'mic'}
              </span>
              <span>{isRecording ? 'Hentikan' : 'Mulai Rekam'}</span>
            </button>

            <button
              type="button"
              disabled={processing || (!hasAudioCapture && !isRecording && !transcript.trim())}
              onClick={() => void handleSummarize()}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {processing ? 'progress_activity' : 'auto_awesome'}
              </span>
              <span>{processing ? 'Memproses AI...' : 'Ubah ke Teks & Kesimpulan AI'}</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
}
