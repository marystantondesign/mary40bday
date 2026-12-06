import Link from "next/link";
import { ArrowLeft } from "./Icons";

export default function BackLink() {
  return (
    <Link href="/" className="back">
      <ArrowLeft />
      Back
    </Link>
  );
}
