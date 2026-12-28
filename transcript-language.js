// Original caption language resolution.
//
// A video's captionTracks are not ordered by "original language". YouTube's
// auto-dub pipeline lists an auto-generated English track BEFORE the video's
// real language — a Polish talk exposes captionTracks = [en (asr), pl (asr)] —
// and youtube-transcript-plus selects `captionTracks[0]` when no lang is
// requested. "No language preference" therefore silently meant "English" for
// every dubbed video.
//
// The player response still carries the original audio language in
// playerCaptionsTracklistRenderer.audioTracks[defaultAudioTrackIndex]
// .audioTrackId (e.g. "pl.4", "en-US.10"). Match that prefix against the
// caption tracks to find the original one. Returns null when the metadata is
// absent (older videos, single-track videos) — callers then keep the previous
// behaviour and fall back to the first available track.

/**
 * @param {object|null} tracklist - playerCaptionsTracklistRenderer from the
 *   Innertube /player response
 * @returns {string|null} languageCode of the caption track that matches the
 *   original audio language, or null when it cannot be determined
 */
export function pickOriginalCaptionLanguage(tracklist) {
  const tracks = tracklist?.captionTracks;
  if (!Array.isArray(tracks) || tracks.length === 0) return null;

  const audioTracks = tracklist?.audioTracks;
  const defaultIndex = tracklist?.defaultAudioTrackIndex;
  const audioTrack =
    Array.isArray(audioTracks) && Number.isInteger(defaultIndex) ? audioTracks[defaultIndex] : null;

  const base = String(audioTrack?.audioTrackId || '')
    .split('.')[0]
    .toLowerCase();
  if (!base) return null;

  const lower = t => String(t?.languageCode || '').toLowerCase();
  const exact = tracks.find(t => lower(t) === base);
  if (exact) return exact.languageCode;

  const prefix = tracks.find(t => lower(t).split('-')[0] === base.split('-')[0]);
  return prefix ? prefix.languageCode : null;
}

/**
 * Read the caption tracklist out of an Innertube /player response.
 * @param {object|null} playerJson
 * @returns {object|null}
 */
export function captionTracklistFromPlayer(playerJson) {
  return (
    playerJson?.captions?.playerCaptionsTracklistRenderer ??
    playerJson?.playerCaptionsTracklistRenderer ??
    null
  );
}
