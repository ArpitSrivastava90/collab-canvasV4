export enum LayerType {
  Rectangle,
  Ellipse,
  Path,
  Text,
  Note,
}
export enum CanvasMode {
  None,
  Pressing,
  SelectionNet,
  Translating,
  Inserting,
  Resizing,
  Pencil,
}
export type CanvasState =
  | {
      // None
      mode: CanvasMode.None;
    }
  | {
      // Selection Mode
      mode: CanvasMode.SelectionNet;
      origin: Point;
      current?: Point;
    }
    | {
      // Translating Mode
      mode: CanvasMode.Translating;
      current: Point;
    }
    | {
      // Resizing Mode
      mode: CanvasMode.Resizing;
      initialBounds: XYWH;
      corner: Side;
    }
  | {
    // Inserting Mode
    mode: CanvasMode.Inserting;
    LayerType:
    | LayerType.Ellipse
    | LayerType.Rectangle
    | LayerType.Text
    | LayerType.Note;
  }
  | {
    // Pencil
    mode: CanvasMode.Pencil;
  }
  | {
    // Pressing
    mode: CanvasMode.Pressing;
    origin: Point;
  };

  
  export type Color = {
  r: number;
  g: number;
  b: number;
};

export type Camera = {
  x: number;
  y: number;
};


export type RectangleLayer = {
  type: LayerType.Rectangle;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
};

export type EllipseLayer = {
  type: LayerType.Ellipse;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
};

export type PathLayer = {
  type: LayerType.Path;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  points: number[][];
  value?: string;
};

export type TextLayer = {
  type: LayerType.Text;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
};

export type NoteLayer = {
  type: LayerType.Note;
  x: number;
  y: number;
  height: number;
  width: number;
  fill: Color;
  value?: string;
};

export type Point = {
  x: number;
  y: number;
};

export type XYWH = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export enum Side {
  Top = 1,
  Bottom = 2,
  Left = 4,
  Right = 8,
}



export type Layer =
  | RectangleLayer
  | EllipseLayer
  | PathLayer
  | TextLayer
  | NoteLayer;
