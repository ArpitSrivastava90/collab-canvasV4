import { Canvas } from "../_components/canvas";
import { Loading } from "../_components/loading";
import { Room } from "../_components/room";

const BoardIdPage = async ({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) => {
  const { boardId } = await params;
  return (
    <Room roomId={boardId} fallback={<Loading />}>
      <Canvas boardId={boardId} />
    </Room>
  );
};

export default BoardIdPage;
