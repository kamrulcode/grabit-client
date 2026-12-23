import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function PersonAvatar({ name, image }: { name: string; image: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <Avatar aria-hidden="true" className="size-10 shrink-0">
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
}
