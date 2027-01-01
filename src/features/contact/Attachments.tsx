import { Button, FileTrigger } from 'react-aria-components';
import { limits } from '@shared/inquiry';
import type { InquiryForm } from './useInquiryForm';

/** 写真と図面の添付 */
export function Attachments({ label, form }: { label: string; form: InquiryForm }) {
  const { files, errors, reading } = form;
  return (
    <div className="files" role="group" aria-labelledby="files-label" aria-describedby="files-note">
      <p className="ui-label" id="files-label">
        {label}
      </p>
      <FileTrigger
        acceptedFileTypes={['image/*', 'application/pdf']}
        allowsMultiple
        onSelect={(list) => void form.addFiles([...(list ?? [])])}
      >
        <Button className="pick" isDisabled={reading}>
          ファイルを選ぶ
        </Button>
      </FileTrigger>
      <p className="note" id="files-note">
        {limits.count}点、合計{limits.total / 1_000_000}
        MBまで。写真は小さくしてから添付し、撮影場所の記録は消します。表札、車のナンバー、人の顔は写さないようお願いします。
      </p>
      {reading && <p role="status">読み込んでいます</p>}
      {errors.files && (
        <p className="err" role="alert">
          {errors.files}
        </p>
      )}
      {files.length > 0 && (
        <ul>
          {files.map((file, i) => (
            <li key={`${i}-${file.name}`}>
              <span>{file.name}</span>
              <Button aria-label={`${file.name}を外す`} isDisabled={reading} onPress={() => form.removeFile(i)}>
                外す
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
