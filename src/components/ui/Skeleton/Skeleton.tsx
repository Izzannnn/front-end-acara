import { cn } from "@/utils/cn";

interface PropTypes {
    className?: string;
}

const Skeleton = (props: PropTypes) => (
    <div aria-hidden="true" className={cn("animate-pulse rounded-xl bg-sand motion-reduce:animate-none", props.className)} />
);

export default Skeleton;
