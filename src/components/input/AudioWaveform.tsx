'use client';

import { useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';

interface AudioWaveformProps {
  analyserNode?: AnalyserNode;
  audioBuffer?: AudioBuffer;
  isRecording: boolean;
  className?: string;
}

const BAR_WIDTH = 3;
const BAR_GAP = 2;
const BAR_MIN_HEIGHT = 2;
const RECORDING_COLOR = '#10b981';
const IDLE_COLOR = '#9ca3af';
const PLAYBACK_COLOR = '#10b981';
function AudioWaveform({ analyserNode, audioBuffer, isRecording, className }: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const drawStaticWaveform = useCallback((canvas: HTMLCanvasElement, buffer: AudioBuffer) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const width = rect.width;
    const height = rect.height;
    ctx.clearRect(0, 0, width, height);
    const channelData = buffer.getChannelData(0);
    const totalBars = Math.floor(width / (BAR_WIDTH + BAR_GAP));
    const samplesPerBar = Math.floor(channelData.length / totalBars);
    for (let i = 0; i < totalBars; i++) {
      let sum = 0;
      const start = i * samplesPerBar;
      for (let j = start; j < start + samplesPerBar && j < channelData.length; j++) {
        sum += Math.abs(channelData[j]);
      }
      const average = sum / samplesPerBar;
      const barHeight = Math.max(BAR_MIN_HEIGHT, average * height * 0.85);
      const x = i * (BAR_WIDTH + BAR_GAP);
      const y = (height - barHeight) / 2;
      ctx.fillStyle = PLAYBACK_COLOR;
      ctx.beginPath();
      ctx.roundRect(x, y, BAR_WIDTH, barHeight, 1);
      ctx.fill();
    }
  }, []);

  const drawLiveWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserNode) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const width = rect.width;
    const height = rect.height;
    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const draw = () => {
      animationFrameRef.current = requestAnimationFrame(draw);
      analyserNode.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, width, height);
      const totalBars = Math.floor(width / (BAR_WIDTH + BAR_GAP));
      const samplesPerBar = Math.floor(bufferLength / totalBars);
      for (let i = 0; i < totalBars; i++) {
        let sum = 0;
        const start = i * samplesPerBar;
        for (let j = start; j < start + samplesPerBar && j < bufferLength; j++) {
          sum += dataArray[j];
        }
        const average = sum / samplesPerBar;
        const normalized = average / 255;
        const barHeight = Math.max(BAR_MIN_HEIGHT, normalized * height * 0.85);
        const x = i * (BAR_WIDTH + BAR_GAP);
        const y = (height - barHeight) / 2;
        ctx.fillStyle = isRecording ? RECORDING_COLOR : IDLE_COLOR;
        ctx.beginPath();
        ctx.roundRect(x, y, BAR_WIDTH, barHeight, 1);
        ctx.fill();
      }
    };
    draw();
  }, [analyserNode, isRecording]);

  useEffect(() => {
    if (analyserNode && !audioBuffer) { drawLiveWaveform(); }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = 0;
      }
    };
  }, [analyserNode, audioBuffer, drawLiveWaveform]);

  useEffect(() => {
    if (audioBuffer && canvasRef.current) {
      drawStaticWaveform(canvasRef.current, audioBuffer);
    }
  }, [audioBuffer, drawStaticWaveform]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      if (audioBuffer && canvasRef.current) {
        drawStaticWaveform(canvasRef.current, audioBuffer);
      }
    });
    observer.observe(container);
    return () => { observer.disconnect(); };
  }, [audioBuffer, drawStaticWaveform]);

  useEffect(() => {
    if (!analyserNode && !audioBuffer && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      const width = rect.width;
      const height = rect.height;
      ctx.clearRect(0, 0, width, height);
      const totalBars = Math.floor(width / (BAR_WIDTH + BAR_GAP));
      for (let i = 0; i < totalBars; i++) {
        const x = i * (BAR_WIDTH + BAR_GAP);
        const y = (height - BAR_MIN_HEIGHT) / 2;
        ctx.fillStyle = IDLE_COLOR;
        ctx.beginPath();
        ctx.roundRect(x, y, BAR_WIDTH, BAR_MIN_HEIGHT, 1);
        ctx.fill();
      }
    }
  }, [analyserNode, audioBuffer]);

  return (
    <div ref={containerRef} className={cn('relative w-full overflow-hidden rounded-lg', className)}>
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        aria-label={
          isRecording
            ? 'Live audio waveform visualization'
            : audioBuffer
              ? 'Recorded audio waveform'
              : 'Audio waveform placeholder'
        }
      />
    </div>
  );
}

export { AudioWaveform };
