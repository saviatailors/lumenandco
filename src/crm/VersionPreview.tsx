import { ExternalLink } from "lucide-react";
import { useVersionUrl, type Version } from "./data";
import { buttonClass } from "./ui";

const IMAGE = /\.(png|jpe?g|gif|webp|avif)$/i;
const VIDEO = /\.(mp4|webm|mov)$/i;

/** Shows an image or video in place, and links to anything else. */
export default function VersionPreview({ version, title }: { version: Version; title: string }) {
  const url = useVersionUrl(version);
  if (url.error) {
    return <p className="text-sm text-red-700">The file couldn't be opened: {url.error.message}</p>;
  }
  if (!url.data) return <p className="text-sm text-neutral-600">Loading…</p>;

  const name = (version.file_path || version.link).split("?")[0];
  const media = "max-h-[60dvh] w-full rounded-lg bg-neutral-100 object-contain";
  return (
    <div className="space-y-2">
      {IMAGE.test(name) && <img className={media} src={url.data} alt={title} />}
      {VIDEO.test(name) && (
        <video className={media} src={url.data} controls playsInline preload="metadata" />
      )}
      <a className={buttonClass()} href={url.data} target="_blank" rel="noreferrer">
        <ExternalLink className="h-4 w-4" aria-hidden /> Open version {version.version}
      </a>
    </div>
  );
}
