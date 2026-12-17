/**
 * サイト設定ファイル
 * ------------------------------------------------------------
 * サービス名・報酬・会社情報・問い合わせ先・画像などはここで一元管理します。
 * 未確定の項目は空文字 "" のままにしておくと、ページ上では
 * 「契約前に個別にご説明します」などの既定文言が表示されます。
 *
 * ※ 検索エンジン / SNS 向けの <title>・description・OGP は
 *    クローラーが JavaScript を実行しない場合があるため、
 *    index.html の <head> 内を直接編集してください。
 */
window.SITE_CONFIG = {
  /** サービス名（仮称） */
  service: {
    name: "Lumière",
    sub: "Creator Program",
  },

  /** 運営会社情報（未確定の項目は空のままで可） */
  company: {
    name: "", // 例: "株式会社〇〇"
    address: "",
    representative: "",
    business: "ファンサイト運営・デジタルコンテンツ販売",
  },

  /** 問い合わせ先 */
  contact: {
    email: "", // 例: "entry@example.com"（空の場合はメールリンクを表示しません）
  },

  /** 規約類（privacy.html に表示） */
  legal: {
    privacyEnactedOn: "", // プライバシーポリシーの制定日 例: "20XX年X月X日"
  },

  /**
   * 応募フォームの送信先 URL（POST / JSON）
   * 空の場合、フォーム送信は「準備中」と表示され、送信は行われません（成功を偽装しません）。
   */
  form: {
    endpoint: "",
  },

  /** 各種リンク（空の場合はリンクを無効表示にします） */
  links: {
    company: "", // 会社概要ページ
    privacy: "privacy.html", // プライバシーポリシー
    terms: "", // 利用規約
    line: "", // LINE公式アカウント URL（設定すると固定CTAにLINEボタンが表示されます）
  },

  /**
   * 報酬表示
   * 金額・分配率が確定したら文字列で設定してください（例: "1セットあたり 〇〇円〜"）。
   * 根拠のない収入実績や高収入の保証にあたる表現は記載しないでください。
   */
  rewards: {
    fixed: {
      amount: "",
      fallback: "金額は契約前に個別にご説明します",
    },
    revenueShare: {
      amount: "", // 例: "販売額の〇〇%"
      fallback: "分配率・計算方法は契約前に個別にご説明します",
    },
  },

  /**
   * 掲載・販売する媒体（実際に運用する媒体だけを記載してください）
   * logo にロゴ画像のパス（例: "images/platforms/onlyfans.svg"）を入れると、
   * 枠内に縦横比を保って表示されます。空の場合はプレースホルダーを表示します。
   * name は募集要項・よくある質問の文章にも反映されます。
   */
  platforms: [
    { name: "OnlyFans", logo: "" },
    { name: "Fansly", logo: "" },
    { name: "Patreon", logo: "" },
    { name: "FANBOX", logo: "" },
  ],

  /**
   * 画像パス（例: "images/hero.jpg"）
   * 成人であること・商用利用許諾が確認された素材のみ使用してください。
   * 空の場合は上品なプレースホルダーを表示します。
   */
  images: {
    hero: { src: "", alt: "やわらかな光の中で微笑む女性のポートレート" },
    lingerie: { src: "", alt: "ランジェリー写真のイメージ" },
    sexy: { src: "", alt: "セクシー写真のイメージ" },
    adult: { src: "", alt: "アダルト写真のイメージ" },
  },
};
