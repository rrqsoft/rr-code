// The production icon, as GitHub shows the rrw app, whatever this build's channel.
import appIconUrl from "../../../../assets/prod/rrw-black-web-apple-touch-180.png";

export function RrwAppIcon(props: { readonly className?: string }) {
  return <img src={appIconUrl} alt="" className={props.className} />;
}
