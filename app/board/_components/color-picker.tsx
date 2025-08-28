"use client";

import { colorToCss } from "@/lib/utils";
import { Color } from "@/types/canvas";

interface ColorPickerProps {
  onChange: (color: Color) => void;
}

export const ColorPicker = ({ onChange }: ColorPickerProps) => {
  return (
    <div className="flex flex-wrap gap-2  items-center max-w-[164px] p-1 m-auto  ">
      <ColorButton onClick={onChange} color={{ r: 230, g: 57, b: 70 }} />{" "}
      {/* Red */}
      <ColorButton onClick={onChange} color={{ r: 253, g: 203, b: 110 }} />{" "}
      {/* Yellow/Orange */}
      <ColorButton onClick={onChange} color={{ r: 67, g: 160, b: 71 }} />{" "}
      {/* Green */}
      <ColorButton onClick={onChange} color={{ r: 33, g: 150, b: 243 }} />{" "}
      {/* Blue */}
      <ColorButton onClick={onChange} color={{ r: 103, g: 58, b: 183 }} />{" "}
      {/* Purple */}
      <ColorButton onClick={onChange} color={{ r: 255, g: 87, b: 34 }} />{" "}
      {/* Orange */}
      <ColorButton onClick={onChange} color={{ r: 0, g: 188, b: 212 }} />{" "}
      {/* Teal */}
      <ColorButton onClick={onChange} color={{ r: 121, g: 85, b: 72 }} />{" "}
      {/* Brown */}
      <ColorButton onClick={onChange} color={{ r: 96, g: 125, b: 139 }} />{" "}
      {/* Gray */}
      <ColorButton onClick={onChange} color={{ r: 0, g: 0, b: 0 }} />{" "}
      {/* Black */}
    </div>
  );
};

interface ColorButtonProps {
  onClick: (color: Color) => void;
  color: Color;
}

const ColorButton = ({ onClick, color }: ColorButtonProps) => {
  return (
    <button
      className=" w-8 h-8 items-center flex justify-center hover:opacity-75 transition "
      onClick={() => onClick(color)}
    >
      <div
        className="h-8 w-8 rounded-md border border-neutral-300 "
        style={{
          background: colorToCss(color),
        }}
      ></div>
    </button>
  );
};
