/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { DRAG_DROP_PASTE } from '@lexical/rich-text';
import { isMimeType, mediaFileReader } from '@lexical/utils';
import { COMMAND_PRIORITY_LOW } from 'lexical';
import { useEffect } from 'react';
import { getUploadErrorMessage, uploadFile } from '@/api/file';
import { INSERT_IMAGE_COMMAND } from '../ImagesPlugin';
import { INSERT_PDF_COMMAND } from '../PDFPlugin';

const ACCEPTABLE_IMAGE_TYPES = [
  'image/',
  'image/heic',
  'image/heif',
  'image/gif',
  'image/webp',
];

const ACCEPTABLE_PDF_TYPES = ['application/pdf'];

export default function DragDropPaste() {
  const [editor] = useLexicalComposerContext();
  const { snackbar: setSnackbar } = useAdminSnackbar();

  useEffect(() => {
    return editor.registerCommand(
      DRAG_DROP_PASTE,
      (files) => {
        (async () => {
          const allTypes = [...ACCEPTABLE_IMAGE_TYPES, ...ACCEPTABLE_PDF_TYPES];
          const filesResult = await mediaFileReader(files, allTypes);
          for (const { file } of filesResult) {
            if (isMimeType(file, ACCEPTABLE_IMAGE_TYPES)) {
              uploadFile({ file, type: 'BLOG' })
                .then((src) => {
                  setSnackbar(`${file.name} 이미지가 업로드되었습니다.`);
                  editor.dispatchCommand(INSERT_IMAGE_COMMAND, {
                    altText: file.name,
                    src,
                  });
                })
                .catch((error) => setSnackbar(getUploadErrorMessage(error)));
            } else if (isMimeType(file, ACCEPTABLE_PDF_TYPES)) {
              uploadFile({ file, type: 'BLOG' })
                .then((url) => {
                  setSnackbar(`${file.name} PDF가 업로드되었습니다.`);
                  editor.dispatchCommand(INSERT_PDF_COMMAND, {
                    url,
                    fileName: file.name,
                  });
                })
                .catch((error) => setSnackbar(getUploadErrorMessage(error)));
            }
          }
        })();
        return true;
      },
      COMMAND_PRIORITY_LOW,
    );
  }, [editor, setSnackbar]);

  return null;
}
