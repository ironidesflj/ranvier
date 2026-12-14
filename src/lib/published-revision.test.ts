import {test, expect} from "bun:test";
import {publishedRevision} from "./published-revision";
test("AZ2-002 keeps the ID and answer while removing universal pairing",()=>{
 const old={publicId:"RAN-AZ900-00087",version:1,correctIndex:0,options:"[]",id:"original"};
 const q=publishedRevision(old);
 expect(q.version).toBe(2);
 expect(q.id).toBe(old.id);
 expect(JSON.parse(q.options)[q.correctIndex]).toContain("region pair");
 expect(publishedRevision(q)).toBe(q);
 expect(publishedRevision({...old,version:3}).version).toBe(3);
 expect(publishedRevision({...old,publicId:"RAN-AZ900-00088"}).version).toBe(1);
});
