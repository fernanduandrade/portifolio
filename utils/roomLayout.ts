import { SEATS_PER_TABLE, type RoomPosition } from '~/constants/room'

/** Altura do palco e do bar, que ficam acima das mesas para elas crescerem para baixo sem mudar ninguém de lugar. */
export const STAGE_HEIGHT = 200

const MIN_TABLES = 4
const TABLE_COLUMNS = [26, 74]
const ROW_HEIGHT = 290
const SEAT_OFFSET = 12
const TOP_SEATS = 150
const BOTTOM_SEATS = 234

export const TABLE = { top: 138, width: 20, height: 46 }

const rowTop = (row: number) => STAGE_HEIGHT + row * ROW_HEIGHT

/** Mesas necessárias, sempre em fileiras completas. */
export function tablesFor(people: number) {
  const rows = Math.ceil(people / SEATS_PER_TABLE / TABLE_COLUMNS.length)
  return Math.max(MIN_TABLES, rows * TABLE_COLUMNS.length)
}

export const floorHeight = (tables: number) => rowTop(tables / TABLE_COLUMNS.length)

/** Centro da mesa, em % da largura, e topo dela, em pixels. */
export const tablePosition = (table: number): RoomPosition => ({
  x: TABLE_COLUMNS[table % TABLE_COLUMNS.length],
  y: rowTop(Math.floor(table / TABLE_COLUMNS.length)) + TABLE.top,
})

export function seatPosition(seat: number): RoomPosition & { behindTable: boolean } {
  const table = tablePosition(Math.floor(seat / SEATS_PER_TABLE))
  const inTable = seat % SEATS_PER_TABLE
  const behindTable = inTable < 2
  return {
    x: table.x + (inTable % 2 ? SEAT_OFFSET : -SEAT_OFFSET),
    y: table.y - TABLE.top + (behindTable ? TOP_SEATS : BOTTOM_SEATS),
    behindTable,
  }
}

export function isOnTable({ x, y }: RoomPosition) {
  if (y < STAGE_HEIGHT) return false
  const inRow = (y - STAGE_HEIGHT) % ROW_HEIGHT
  return (
    TABLE_COLUMNS.some((column) => Math.abs(x - column) <= TABLE.width / 2) &&
    inRow > TABLE.top + 8 &&
    inRow < TABLE.top + TABLE.height + 4
  )
}

export type SceneryItem = { kind: string; x: number; y: number; width: number }

const STAGE: SceneryItem[] = [
  { kind: 'bar', x: 16, y: 122, width: 104 },
  { kind: 'screen', x: 50, y: 98, width: 116 },
  { kind: 'speaker', x: 34, y: 116, width: 26 },
  { kind: 'speaker', x: 66, y: 116, width: 26 },
  { kind: 'microphone', x: 50, y: 122, width: 16 },
  { kind: 'turntables', x: 84, y: 122, width: 100 },
  { kind: 'plant', x: 5, y: 190, width: 32 },
  { kind: 'plant', x: 95, y: 190, width: 32 },
]

/** Cenário do evento. `x` é o centro em %, `y` é a base e `width` a largura máxima, em pixels. */
export const scenery = (tables: number): SceneryItem[] => [
  ...STAGE,
  ...Array.from({ length: tables / TABLE_COLUMNS.length }, (_, row) => ({
    kind: row % 2 ? 'plant' : 'balloons',
    x: 50,
    y: rowTop(row) + 200,
    width: 36,
  })),
]

/** Mantém o avatar e o nome dentro da sala, que encolhe quando há menos mesas. */
export function insideFloor({ x, y }: RoomPosition, tables: number): RoomPosition {
  return {
    x: Math.min(92, Math.max(8, x)),
    y: Math.min(floorHeight(tables) - 44, Math.max(76, y)),
  }
}
