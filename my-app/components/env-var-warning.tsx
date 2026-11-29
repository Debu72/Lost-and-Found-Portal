import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export function EnvVarWarning() {
  return (
    <div className="flex gap-2 sm:gap-4 items-center">
      <Badge variant="outline" className="font-normal text-[11px] sm:text-xs whitespace-nowrap">
        Env vars required
      </Badge>
      <div className="hidden sm:flex gap-2">
        <Button size="sm" variant="outline" disabled>
          Sign in
        </Button>
        <Button size="sm" variant="default" disabled>
          Sign up
        </Button>
      </div>
    </div>
  );
}
