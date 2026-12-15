import {
  $getRoot,
  $getSelection,
  $isRangeSelection,
  LexicalEditor,
} from 'lexical';

/** 커서 위치에 글자를 넣는다. 아직 커서를 둔 적이 없으면 본문 끝에 넣는다 */
export const insertTextAtCursor = (
  editor: LexicalEditor | null,
  text: string,
) => {
  if (!editor) return;
  editor.update(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) selection.insertText(text);
    else $getRoot().selectEnd().insertText(text);
  });
  editor.focus();
};
