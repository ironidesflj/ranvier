import { az2Questions } from "../data/questions/az2-architecture-services";

// Existing databases can lag behind the versioned bank until the next seed.
// Keep attempt IDs, order and grading intact. Never override a newer revision.
const correction = az2Questions.find(q => q.key === "AZ2-002")!;
export function publishedRevision<T extends {publicId:string;version:number;correctIndex:number}>(row:T):T {
  if (row.publicId !== "RAN-AZ900-00087" || row.version >= 2 || row.correctIndex !== correction.correctIndex) return row;
  return {...row, version:2, stem:correction.stem, options:JSON.stringify(correction.options),
    explanationEn:correction.explanationEn, explanationPt:correction.explanationPt};
}
