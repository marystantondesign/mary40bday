import Link from "next/link";
import { HeartIcon, MicIcon, PencilIcon, VideoIcon } from "./Icons";

const WAYS = {
  say: { href: "/say", label: "Say it", Icon: MicIcon },
  show: { href: "/show", label: "Show it", Icon: VideoIcon },
  write: { href: "/write", label: "Write it", Icon: PencilIcon },
};

export default function ThankYou({ done }: { done: keyof typeof WAYS }) {
  const others = (Object.keys(WAYS) as (keyof typeof WAYS)[]).filter((k) => k !== done);
  return (
    <div className="thanks" role="status">
      <div className="hero-mark">
        <HeartIcon size={44} />
      </div>
      <h1>Thank you!</h1>
      <p>Mary is going to love this. It means a lot that you took the time.</p>
      <div className="more">
        <p className="more-title">Mary would love all three. Want to add another?</p>
        {others.map((k, i) => {
          const { href, label, Icon } = WAYS[k];
          return (
            <Link key={k} href={href} className={i === 0 ? "btn btn-primary" : "btn btn-ghost"}>
              <Icon size={24} />
              {label}
            </Link>
          );
        })}
        <Link href="/" className="text-link">
          Back to the start
        </Link>
      </div>
    </div>
  );
}
