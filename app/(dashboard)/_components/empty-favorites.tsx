import Image from "next/image";
import emptyboards from "../../(images)/emptyboards.svg";

export const EmptyFavorites = () => {
  return (
    <div className="h-full  w-full flex  flex-col items-center justify-center">
      <Image src={emptyboards} alt="Empty" height={340} width={340} />
      <h2 className="text-2xl font-semibold mt-6">No Favorite boards</h2>
      <p className="text-muted-foreground text-sm mt-2">
        Try Favoriting a board
      </p>
    </div>
  );
};
