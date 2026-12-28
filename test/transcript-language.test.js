import assert from 'node:assert/strict';
import test from 'node:test';
import { pickOriginalCaptionLanguage, captionTracklistFromPlayer } from '../transcript-language.js';

// Real shape of the ANDROID player response for a Polish video that YouTube
// auto-dubbed to English: captionTracks[0] is 'en', the original audio is 'pl'.
const polishVideoTracklist = {
  captionTracks: [
    { languageCode: 'en', kind: 'asr', vssId: 'a.en' },
    { languageCode: 'pl', kind: 'asr', vssId: 'a.pl' },
  ],
  audioTracks: [{ audioTrackId: 'pl.4' }, { audioTrackId: 'en-US.10' }],
  defaultAudioTrackIndex: 0,
};

test('pickOriginalCaptionLanguage picks the original audio language, not captionTracks[0]', () => {
  assert.equal(pickOriginalCaptionLanguage(polishVideoTracklist), 'pl');
});

test('pickOriginalCaptionLanguage matches a region-qualified audio track id by prefix', () => {
  const tracklist = {
    captionTracks: [{ languageCode: 'en' }, { languageCode: 'de' }],
    audioTracks: [{ audioTrackId: 'en-US.10' }],
    defaultAudioTrackIndex: 0,
  };
  assert.equal(pickOriginalCaptionLanguage(tracklist), 'en');
});

test('pickOriginalCaptionLanguage returns null when the player exposes no audioTrackId', () => {
  const tracklist = {
    captionTracks: [{ languageCode: 'en', kind: 'asr' }],
    audioTracks: [{}],
    defaultAudioTrackIndex: 0,
  };
  assert.equal(pickOriginalCaptionLanguage(tracklist), null);
});

test('pickOriginalCaptionLanguage returns null when no caption track matches the audio language', () => {
  const tracklist = {
    captionTracks: [{ languageCode: 'en' }],
    audioTracks: [{ audioTrackId: 'pl.4' }],
    defaultAudioTrackIndex: 0,
  };
  assert.equal(pickOriginalCaptionLanguage(tracklist), null);
});

test('pickOriginalCaptionLanguage is defensive about missing data', () => {
  assert.equal(pickOriginalCaptionLanguage(null), null);
  assert.equal(pickOriginalCaptionLanguage({}), null);
  assert.equal(pickOriginalCaptionLanguage({ captionTracks: [] }), null);
  assert.equal(
    pickOriginalCaptionLanguage({
      captionTracks: [{ languageCode: 'en' }],
      audioTracks: [{ audioTrackId: 'pl.4' }],
      defaultAudioTrackIndex: 5, // out of range
    }),
    null,
  );
});

test('captionTracklistFromPlayer reads both caption response shapes', () => {
  const nested = { captions: { playerCaptionsTracklistRenderer: polishVideoTracklist } };
  const flat = { playerCaptionsTracklistRenderer: polishVideoTracklist };
  assert.equal(captionTracklistFromPlayer(nested), polishVideoTracklist);
  assert.equal(captionTracklistFromPlayer(flat), polishVideoTracklist);
  assert.equal(captionTracklistFromPlayer({}), null);
  assert.equal(captionTracklistFromPlayer(null), null);
});
