'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Play, Pause, RotateCcw, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import { AudioWaveform } from '@/components/input/AudioWaveform';

type RecorderState = 'idle' | 'recording' | 'paused' | 'stopped';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  maxDuration?: number;
  className?: string;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return mins.toString().padStart(2, '0') + ':' + secs.toString().padStart(2, '0');
}

function AudioRecorder({
  onRecordingComplete,
  maxDuration = 3600,
  className,
}: AudioRecorderProps) {
  const [state, setState] = useState<RecorderState>('idle');
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | undefined>(undefined);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | undefined>(undefined);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedDurationRef = useRef<number>(0);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const playbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Check browser support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const supported =
        typeof navigator.mediaDevices !== 'undefined' &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof MediaRecorder !== 'undefined';
      setIsSupported(supported);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllStreams();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopAllStreams = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (playbackTimerRef.current) { clearInterval(playbackTimerRef.current); playbackTimerRef.current = null; }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') { mediaRecorderRef.current.stop(); }
    if (streamRef.current) { streamRef.current.getTracks().forEach((track) => track.stop()); streamRef.current = null; }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') { audioContextRef.current.close(); audioContextRef.current = null; }
    if (audioElementRef.current) { audioElementRef.current.pause(); audioElementRef.current = null; }
    setAnalyserNode(undefined);
  }, []);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now() - pausedDurationRef.current * 1000;
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      setDuration(elapsed);
      if (elapsed >= maxDuration) { stopRecording(); }
    }, 100);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxDuration]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const startRecording = useCallback(async () => {
    setError(null);
    setRecordedBlob(null);
    setAudioBuffer(undefined);
    setDuration(0);
    pausedDurationRef.current = 0;
    chunksRef.current = [];
    if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, sampleRate: 44100 },
      });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);
      setAnalyserNode(analyser);

      const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
      let selectedMimeType = '';
      for (const mt of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mt)) { selectedMimeType = mt; break; }
      }

      const options: MediaRecorderOptions = selectedMimeType ? { mimeType: selectedMimeType } : {};
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: selectedMimeType || 'audio/webm' });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        const reader = new FileReader();
        reader.onloadend = () => {
          const arrayBuffer = reader.result as ArrayBuffer;
          const offlineCtx = new AudioContext();
          offlineCtx.decodeAudioData(arrayBuffer).then((decoded) => {
            setAudioBuffer(decoded); offlineCtx.close();
          }).catch(() => { offlineCtx.close(); });
        };
        reader.readAsArrayBuffer(blob);
      };

      mediaRecorder.start(250);
      setState('recording');
      startTimer();
    } catch (err) {
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') {
          setError('Microphone access was denied. Please allow microphone access in your browser settings and try again.');
        } else if (err.name === 'NotFoundError') {
          setError('No microphone was found. Please connect a microphone and try again.');
        } else {
          setError('Failed to access microphone: ' + err.message);
        }
      } else {
        setError('An unexpected error occurred while starting the recording.');
      }
      stopAllStreams();
    }
  }, [audioUrl, startTimer, stopAllStreams]);

  const stopRecording = useCallback(() => {
    stopTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close(); audioContextRef.current = null;
    }
    setAnalyserNode(undefined);
    setState('stopped');
  }, [stopTimer]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      pausedDurationRef.current = duration;
      stopTimer();
      setState('paused');
    }
  }, [duration, stopTimer]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      startTimer();
      setState('recording');
    }
  }, [startTimer]);

  const reRecord = useCallback(() => {
    stopAllStreams();
    setRecordedBlob(null);
    setAudioBuffer(undefined);
    setDuration(0);
    setPlaybackTime(0);
    setIsPlaying(false);
    if (audioUrl) { URL.revokeObjectURL(audioUrl); setAudioUrl(null); }
    setState('idle');
  }, [audioUrl, stopAllStreams]);

  const handleUseRecording = useCallback(() => {
    if (recordedBlob) { onRecordingComplete(recordedBlob, duration); }
  }, [recordedBlob, duration, onRecordingComplete]);

  const togglePlayback = useCallback(() => {
    if (!audioUrl) return;
    if (isPlaying) {
      audioElementRef.current?.pause();
      if (playbackTimerRef.current) { clearInterval(playbackTimerRef.current); playbackTimerRef.current = null; }
      setIsPlaying(false);
    } else {
      if (!audioElementRef.current) {
        audioElementRef.current = new Audio(audioUrl);
        audioElementRef.current.onended = () => {
          setIsPlaying(false); setPlaybackTime(0);
          if (playbackTimerRef.current) { clearInterval(playbackTimerRef.current); playbackTimerRef.current = null; }
        };
      }
      audioElementRef.current.play();
      setIsPlaying(true);
      playbackTimerRef.current = setInterval(() => {
        if (audioElementRef.current) { setPlaybackTime(audioElementRef.current.currentTime); }
      }, 100);
    }
  }, [audioUrl, isPlaying]);

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioElementRef.current || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const seekTime = percentage * duration;
    audioElementRef.current.currentTime = seekTime;
    setPlaybackTime(seekTime);
  }, [duration]);

  if (!isSupported) {
    return (
      <div className={cn('rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6 text-center', className)}>
        <AlertCircle className="mx-auto mb-3 h-10 w-10 text-[var(--text-tertiary)]" />
        <h3 className="mb-1 text-lg font-semibold text-[var(--text-primary)]">Browser Not Supported</h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Audio recording is not supported in your browser. Please use a modern browser such as Chrome, Firefox, or Edge.
        </p>
      </div>
    );
  }

  return (
    <div className={cn('rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6', className)}>
      {error && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Waveform visualization */}
      <div className="mb-4">
        {state === 'stopped' && audioBuffer ? (
          <div className="relative cursor-pointer" onClick={handleSeek}>
            <AudioWaveform audioBuffer={audioBuffer} isRecording={false} className="h-24" />
            {duration > 0 && (
              <div
                className="pointer-events-none absolute top-0 bottom-0 left-0 bg-brand-500/10"
                style={{ width: (playbackTime / duration) * 100 + '%' }}
              />
            )}
          </div>
        ) : (
          <AudioWaveform analyserNode={analyserNode} isRecording={state === 'recording'} className="h-24" />
        )}
      </div>

      {/* Timer display */}
      <div className="mb-4 flex items-center justify-center gap-3">
        {state === 'recording' && (
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
          </span>
        )}
        {state === 'paused' && <span className="h-3 w-3 rounded-full bg-amber-500" />}
        <span className="font-mono text-2xl font-semibold text-[var(--text-primary)]">
          {state === 'stopped' && isPlaying
            ? formatTime(playbackTime) + ' / ' + formatTime(duration)
            : formatTime(duration)}
        </span>
        {state === 'recording' && (
          <span className="text-xs text-[var(--text-tertiary)]">
            max {formatTime(maxDuration)}
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {state === 'idle' && (
          <Button onClick={startRecording} size="lg">
            <Mic className="h-5 w-5" />
            Start Recording
          </Button>
        )}

        {state === 'recording' && (
          <>
            <Button variant="secondary" onClick={pauseRecording}>
              <Pause className="h-4 w-4" /> Pause
            </Button>
            <Button variant="danger" onClick={stopRecording}>
              <Square className="h-4 w-4" /> Stop
            </Button>
          </>
        )}

        {state === 'paused' && (
          <>
            <Button onClick={resumeRecording}>
              <Mic className="h-4 w-4" /> Resume
            </Button>
            <Button variant="danger" onClick={stopRecording}>
              <Square className="h-4 w-4" /> Stop
            </Button>
          </>
        )}

        {state === 'stopped' && (
          <>
            <Button variant="secondary" onClick={togglePlayback}>
              {isPlaying ? (
                <><Pause className="h-4 w-4" /> Pause</>
              ) : (
                <><Play className="h-4 w-4" /> Play</>
              )}
            </Button>
            <Button variant="ghost" onClick={reRecord}>
              <RotateCcw className="h-4 w-4" /> Re-record
            </Button>
            <Button onClick={handleUseRecording}>
              <Check className="h-4 w-4" /> Use Recording
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export { AudioRecorder };
