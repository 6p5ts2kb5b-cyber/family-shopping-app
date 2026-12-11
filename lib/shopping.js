// 買い物リスト：親のアプリ（app.html）と同じ名前のそろえ方・文書ID。子ども用タブレットからも使う。
// Firestore：shoppingItems/{encode(name)} = { name, quantity, done, createdAt, doneAt }
export const NAME_MAX = 60;
export const clean = (s) => String(s ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ');
export const key = (s) => clean(s).toLocaleLowerCase('ja-JP');
export const encode = (s) => Array.from(new TextEncoder().encode(key(s)), (x) => x.toString(16).padStart(2, '0')).join('');
/** まだ買っていない同じ名前があるか（表記ゆれも同じ） */
export const listed = (items, name) => (items || []).find((x) => !x.done && key(x.name) === key(name)) || null;
/** 新しく入れるときの形（名前がおかしければ null） */
export function newItem(name, now = Date.now()) {
  const n = clean(name);
  if (!n || n.length > NAME_MAX) return null;
  return { name: n, quantity: 1, done: false, createdAt: now, doneAt: null };
}
/** 買うものだけ（新しく入れた順が上） */
export const todoItems = (items) => (items || []).filter((x) => !x.done && x.name).sort((a, b) => (Number(b.createdAt?.seconds ? b.createdAt.seconds * 1000 : b.createdAt) || 0) - (Number(a.createdAt?.seconds ? a.createdAt.seconds * 1000 : a.createdAt) || 0));
/** よく買うもの（名前順） */
export const favList = (favs) => (favs || []).filter((f) => f && clean(f.name)).slice().sort((a, b) => key(a.name).localeCompare(key(b.name), 'ja'));
