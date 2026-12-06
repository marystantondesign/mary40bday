import Link from "next/link";
import { CakeIcon, MicIcon, PencilIcon, VideoIcon } from "./Icons";
import { Corners, ShapeRow } from "./Shapes";

const WAYS = {
  say: { href: "/say", label: "Say it", Icon: MicIcon },
  show: { href: "/show", label: "Show it", Icon: VideoIcon },
  write: { href: "/write", label: "Write it", Icon: PencilIcon },
};

export default function ThankYou({ done }: { done: keyof typeof WAYS }) {
  const others = (Object.keys(WAYS) as (keyof typeof WAYS)[]).filter((k) => k !== done);
  return (
    <div className="thanks" role="status">
      <Corners />
      <div className="hero-mark">
        <CakeIcon size={48} />
      </div>
      <h1>Thank you!</h1>
      <ShapeRow />
      <div className="more">
        <p className="more-title">
          I would love to have 1&nbsp;million stories from you, in 1&nbsp;million different ways. So feel free to keep&nbsp;going!
        </p>
        <p className="more-ask">Add another?</p>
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
