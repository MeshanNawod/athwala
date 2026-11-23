/* Athwala – database
   Uses Firebase when js/config.js has keys, otherwise the demo store (this browser only).
   Both stores export the same functions:
     onUser(cb)                    cb({uid, email, name, phone, role, isAdmin}) or cb(null)
     signUp({name, email, pass, phone, role})
     signIn(email, pass) / googleSignIn() / resetPassword(email) / logout()
     setRole(role)                 "user" or "worker" for the signed-in account
     get(col, id)                  one document or null
     set(col, id, data)            create or replace
     update(col, id, data)         merge fields
     add(col, data)                new document, returns id
     remove(col, id)
     watch(col, cb, filter?)       live list; filter = [field, op, value]; returns stop()
*/
import { firebaseConfig } from "./config.js";

export const LIVE = !!firebaseConfig.apiKey;
const DB = LIVE ? await import("./db-firebase.js") : await import("./db-local.js");
export default DB;
