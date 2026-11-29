export const surveyCopy = {
  en: {
    language: 'Language', progress: 'Completion', optional: 'Optional', choose: 'Select…', other: 'Other', otherHint: 'Tell us more',
    answered: (n: number, total: number) => n + ' of ' + total + ' answered', ready: 'All done · ready to send',
    required: 'Please fill this in', pick: 'Please pick one', otherError: 'Tell us what “Other” is', invalidEmail: 'Check the email address',
    noSavings: 'No time saved', feedback: 'That’s useful feedback too', saved: (n: number) => n + ' workhour' + (n === 1 ? '' : 's') + ' saved',
    faster: (n: number) => n + '% faster', addImages: 'Tap to add images', imageHint: 'or drag & drop · any image format',
    needImage: 'Please add at least one image', add: 'Add', remove: 'Remove image',
    size: (n: number, max: number) => n + ' MB of ' + max + ' MB',
    tooLarge: (n: number) => 'Remove a file to stay within ' + n + ' MB.',
    submit: 'Submit', sending: 'Sending…', success: 'Your response was submitted.', thanks: 'Thank you!',
    error: 'Couldn’t send. Check your connection and try again.', again: 'Fill in another',
  },
  ja: {
    language: '言語', progress: '入力状況', optional: '任意', choose: '選択してください', other: 'その他', otherHint: '内容を入力',
    answered: (n: number, total: number) => total + '問中 ' + n + '問 回答済み', ready: '入力完了 · 送信できます',
    required: '入力してください', pick: '選択してください', otherError: '「その他」の内容を入力してください', invalidEmail: 'メールアドレスを確認してください',
    noSavings: '短縮なし', feedback: 'それも大切なフィードバックです', saved: (n: number) => n + '時間 短縮',
    faster: (n: number) => n + '% 速く制作', addImages: 'タップして画像を追加', imageHint: 'またはドラッグ＆ドロップ · すべての画像形式に対応',
    needImage: '画像を1枚以上追加してください', add: '追加', remove: '画像を削除',
    size: (n: number, max: number) => n + 'MB / ' + max + 'MB',
    tooLarge: (n: number) => 'ファイルを減らして合計' + n + 'MB以内にしてください。',
    submit: '送信', sending: '送信中…', success: '回答を送信しました。', thanks: 'ありがとうございます！',
    error: '送信できませんでした。接続を確認してもう一度お試しください。', again: 'もう一件入力する',
  },
}

export type SurveyCopy = typeof surveyCopy.en
