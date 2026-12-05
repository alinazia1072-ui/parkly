import { Link } from "react-router-dom";
import { Empty } from "../components/UI";

export default function NotFound() {
  return (
    <div className="container section">
      <Empty icon="MapPinOff" title="This page doesn’t exist" action={<Link to="/" className="btn">Back to home</Link>}>The link may be broken or the page may have moved.</Empty>
    </div>
  );
}
