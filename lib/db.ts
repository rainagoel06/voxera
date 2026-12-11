import Database from "better-sqlite3";
import { randomUUID } from "crypto";

const g = globalThis as unknown as { __vx?: Database.Database };

export const db: Database.Database =
  g.__vx ??
  (g.__vx = (() => {
    const d = new Database(process.env.DATABASE_PATH ?? "voxera.db");
    d.pragma("journal_mode=WAL");
    d.pragma("foreign_keys=ON");
    d.exec(`create table if not exists users(id text primary key,email text unique not null,name text not null,password_hash text not null,verified integer not null default 0,verify_token text,created_at text not null default (datetime('now')));
create table if not exists analyses(id text primary key,user_id text not null references users(id) on delete cascade,audio_reference text,transcript text not null,detected_emotion text not null,emotion_confidence real not null,sentiment text not null,emotion_distribution text not null,linguistic_insights text not null,vocal_features text not null,explanation text not null,speech_intelligence text,created_at text not null default (datetime('now')));
create index if not exists a_user on analyses(user_id,created_at);`);
    try {
      d.exec("alter table analyses add column speech_intelligence text;");
    } catch {}
    return d;
  })());

/* Isolation: every analysis query REQUIRES the session user id and filters on it in SQL. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parse = (r: any) => ({
  ...r,
  emotion_distribution: JSON.parse(r.emotion_distribution),
  linguistic_insights: JSON.parse(r.linguistic_insights),
  vocal_features: JSON.parse(r.vocal_features),
  explanation: JSON.parse(r.explanation),
  speech_intelligence: r.speech_intelligence ? JSON.parse(r.speech_intelligence) : null,
  created_at: r.created_at.replace(" ", "T") + "Z",
});

export const listAnalyses = (uid: string) =>
  db.prepare("select * from analyses where user_id=? order by created_at desc").all(uid).map(parse);

export function insertAnalysis(
  uid: string,
  a: {
    audio_reference: string;
    transcript: string;
    detected_emotion: string;
    emotion_confidence: number;
    sentiment: string;
    emotion_distribution: object;
    linguistic_insights: object;
    vocal_features: object;
    explanation: string[];
    speech_intelligence?: object | null;
  }
) {
  const id = randomUUID();
  db.prepare(
    "insert into analyses(id,user_id,audio_reference,transcript,detected_emotion,emotion_confidence,sentiment,emotion_distribution,linguistic_insights,vocal_features,explanation,speech_intelligence) values(?,?,?,?,?,?,?,?,?,?,?,?)"
  ).run(
    id,
    uid,
    a.audio_reference,
    a.transcript,
    a.detected_emotion,
    a.emotion_confidence,
    a.sentiment,
    JSON.stringify(a.emotion_distribution),
    JSON.stringify(a.linguistic_insights),
    JSON.stringify(a.vocal_features),
    JSON.stringify(a.explanation),
    a.speech_intelligence ? JSON.stringify(a.speech_intelligence) : null
  );
  return parse(db.prepare("select * from analyses where id=? and user_id=?").get(id, uid));
}

export const deleteAnalysis = (uid: string, id: string) =>
  db.prepare("delete from analyses where id=? and user_id=?").run(id, uid).changes > 0;

export const clearAllAnalyses = (uid: string) =>
  db.prepare("delete from analyses where user_id=?").run(uid).changes;
