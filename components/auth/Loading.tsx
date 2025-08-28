import Image from "next/image";

export const Loading = () => {
  return (
    <div className="w-full h-screen flex justify-center items-center relative">
      <Image
        height={300}
        width={200}
        src={"/logo1.svg"}
        alt="Logo"
        className="animate-pulse duration-300"
      />
    </div>
  );
};
