import Link from "next/link";
import { ArrowLeft } from "./Icons";
import { Mark, Ticker } from "./Shapes";

/** Back link, the little square mark, and the shape ticker, at the top of each sharing screen. */
export default function FlowTop() {
  return (
    <>
      <div className="flow-top">
        <Link href="/" className="back">
          <ArrowLeft />
          Back
        </Link>
        <Mark className="flow-mark" />
      </div>
      <Ticker />
    </>
  );
}
