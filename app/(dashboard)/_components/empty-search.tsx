import Image from "next/image";
import emptySearch from "../../(images)/emptysearch.svg";

export const EmptySearch = () => {
  return (
    <div className="h-full  w-full flex  flex-col items-center justify-center">
      <Image src={emptySearch} alt="Empty" height={340} width={340} />
      <h2 className="text-2xl font-semibold mt-6">No Result found !</h2>
      <p className="text-muted-foreground text-sm mt-2">
        Try Searching something else
      </p>
    </div>
  );
};
