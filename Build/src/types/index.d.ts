export type OggContainer = "ogg" | "opus" | "flac";

export interface OggTags {
  title?: string;
  artist?: string;
  album?: string;
  albumArtist?: string;
  trackNumber?: string;
  trackTotal?: string;
  discNumber?: string;
  discTotal?: string;
  date?: string;
  genre?: string;
  comment?: string;
  composer?: string;
  performer?: string;
  lyricist?: string;
  copyright?: string;
  license?: string;
  organization?: string;
  label?: string;
  isrc?: string;
  encoder?: string;
  language?: string;
  bpm?: string;
  key?: string;
  mood?: string;
  replayGainTrackGain?: string;
  replayGainTrackPeak?: string;
  replayGainAlbumGain?: string;
  replayGainAlbumPeak?: string;
}

export type PictureType =
  | "Other"
  | "32x32 pixels 'file icon' (PNG only)"
  | "Other file icon"
  | "Cover (front)"
  | "Cover (back)"
  | "Leaflet page"
  | "Media (e.g. label side of CD)"
  | "Lead artist/lead performer/soloist"
  | "Artist/performer"
  | "Conductor"
  | "Band/Orchestra"
  | "Composer"
  | "Lyricist/text writer"
  | "Recording Location"
  | "During recording"
  | "During performance"
  | "Movie/video screen capture"
  | "A bright coloured fish"
  | "Illustration"
  | "Band/artist logotype"
  | "Publisher/Studio logotype";

export interface OggPicture {
  data: Uint8Array;
  format: string;
  description: string;
  name?: string;
  type?: PictureType;
}

export interface OggLyricLine {
  text: string;
  timestamp?: number;
}

export interface OggLyricsEntry {
  text?: string;
  syncText?: OggLyricLine[];
  language?: string;
  descriptor?: string;
  timeStampFormat?: number;
}

export interface OggCustomComment {
  key: string;
  value: string;
}

export interface OggMetadata {
  tags: OggTags;
  pictures: OggPicture[];
  lyrics: OggLyricsEntry[];
  custom: OggCustomComment[];
}

export interface OggFileInfo {
  container: OggContainer;
  codec?: string;
  sampleRate?: number;
  numberOfChannels?: number;
  bitrate?: number;
  duration?: number;
  tagCount: number;
}

export interface LoadResult extends OggMetadata {
  info: OggFileInfo | null;
}

export interface ProcessResult {
  success: boolean;
  message: string;
}
