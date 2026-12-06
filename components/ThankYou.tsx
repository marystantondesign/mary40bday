import Link from "next/link";
import { HeartIcon } from "./Icons";

export default function ThankYou() {
  return (
    <div className="thanks" role="status">
      <div className="hero-mark">
        <HeartIcon size={44} />
      </div>
      <h1>Thank you!</h1>
      <p>Mary is going to love this. It means a lot that you took the time.</p>
      <div className="actions">
        <Link href="/" className="btn btn-primary">
          Share another
        </Link>
      </div>
    </div>
  );
}
