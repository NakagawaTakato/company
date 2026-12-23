// トップページの文言です（管理画面から編集できない部分）。文章を変えるときはここを書き換えてください。
// 料金・よくある質問・制作実績・お客さまの声・事業者情報は、管理画面の「サイト内容」で変更できます。
import type { IconType } from 'react-icons'
import { FaStore } from 'react-icons/fa6'
import {
  MdApartment,
  MdCheckCircle,
  MdCode,
  MdCurrencyYen,
  MdDescription,
  MdEdit,
  MdMail,
  MdPerson,
  MdRocketLaunch,
  MdSettings,
  MdSms,
  MdSubtitles,
} from 'react-icons/md'

// トップページのタブ名（検索結果に出るタイトル）です。index.html の <title> と同じ文言にしてください。
export const HOME_TITLE = 'ホームページ制作｜AI Nova（個人事業主・店舗・中小企業）'

// 対応エリアです（ページ下の「ご相談」欄に出ます）。index.html の説明文にも地名があるので、変えるときはそちらもそろえてください。
export const SERVICE_AREA = { main: '神戸市・西宮市・尼崎市・伊丹市・大阪市など', note: 'オンラインなら全国' }

// ページ上部のメニューです（押すとページ内の各エリアへ移動します）。
// 半角スペースは、スマホで2行に折り返すときの区切りの位置です（画面には表示されません）。
export type NavItem = { label: string; href: string }

export const NAV: NavItem[] = [
  { label: '特長', href: '#strength' },
  { label: '対応内容', href: '#service' },
  { label: '経歴', href: '#profile' },
  { label: '制作実績', href: '#works' },
  { label: '料金', href: '#price' },
  { label: '安心の お約束', href: '#trust' },
  { label: '制作の 流れ', href: '#flow' },
  { label: 'よくある 質問', href: '#faq' },
]

// ヘッダー右上のボタンです（押すとページ下の「ご相談」エリアへ移動します）
export const HEADER_CTA = { label: 'ご相談はこちら', href: '#contact' }

// プロフィール欄のスキルです。押すと、経歴の中で target と同じ id を持つ行（またはカード）へ移動します。
// target が無いスキルは、押せない表示になります（経歴に関係する行が無いもの）。
export const SKILLS: { label: string; target?: string }[] = [
  { label: 'Python', target: 'skill-python' },
  { label: 'React', target: 'skill-react' },
  { label: 'Laravel / PHP' },
  { label: 'C / C++' },
  { label: 'C# / Unity' },
]

export const STATS = [
  { value: '4', unit: '年間', label: 'IT専門学校で学習', accent: 'var(--c-accent-1)' },
  { value: '2', unit: '回', label: '受賞(金賞・カプコン賞)', accent: 'var(--c-accent-2)' },
  { value: '1', unit: '年間', label: 'IT開発会社で実務', accent: 'var(--c-accent-3)' },
  { value: '1', unit: '人', label: '最初から最後まで担当', accent: 'var(--c-accent-4)' },
]

export type Feature = { icon: IconType; title: string; text: string; accent?: string }

export const STRENGTHS: Feature[] = [
  {
    icon: MdSms,
    title: '窓口がひとつで早い',
    text: 'ご相談から制作、公開後のご連絡まで、すべて私が担当します。担当者の間で話が伝わらない心配がありません。',
  },
  {
    icon: MdPerson,
    title: '担当が途中で変わらない',
    text: 'お客さまの事業やご要望を、最初から最後まで同じ人間が把握したまま進めます。',
  },
  {
    icon: MdCode,
    title: '開発経験にもとづく提案',
    text: '飲食店の予約システムを制作した経験があり、Reactでの開発も経験しているため、予約や問い合わせ管理などの機能もご相談いただけます。',
  },
]

// 「AIを活用した制作体制」エリアの文章です（特長のすぐ下。スマホのメニューが4列×2段で埋まっているため、メニューには入れていません）
export const AI_TEXT =
  '現在は、AnthropicのAI「Claude」を業務の中心に据え、システム開発の上流から下流まで全工程を担当しています。具体的には、UI/UXデザイン、要件定義、基本設計書・詳細設計書の作成、さらに実装を含むシステム全体の構築まで、各工程でClaudeを活用し、効率化と品質向上を両立させています。'

export const SERVICES: Feature[] = [
  {
    icon: MdPerson,
    title: '個人事業主・フリーランス',
    text: '仕事の内容と人柄が伝わる、名刺がわりの1ページから対応します。',
    accent: 'var(--c-accent-1)',
  },
  {
    icon: FaStore,
    title: '飲食店・サロンなどの店舗',
    text: 'メニュー、料金、アクセス、予約への導線を、スマホで見やすく整えます。',
    accent: 'var(--c-accent-2)',
  },
  {
    icon: MdApartment,
    title: '中小企業',
    text: '会社案内、事業紹介、採用情報など、信頼感のあるコーポレートサイトを制作します。',
    accent: 'var(--c-accent-3)',
  },
  {
    icon: MdSubtitles,
    title: 'ランディングページ',
    text: 'サービスの申込や問い合わせにつなげる、1枚完結のページを制作します。',
    accent: 'var(--c-accent-4)',
  },
  {
    icon: MdSettings,
    title: '機能つきのサイト',
    text: '予約システムや問い合わせフォームなど、動きのある機能を開発します。',
    accent: 'var(--c-accent-5)',
  },
  {
    icon: MdEdit,
    title: '修正・更新のご相談',
    text: '既存サイトの修正や、スマホ対応、表示の改善もご相談ください。',
    accent: 'var(--c-accent-6)',
  },
]

export type CareerItem = {
  period: string
  title: string
  icon?: IconType
  accent: string
  rows?: { label: string; text: string; id?: string }[]
  text?: string
  id?: string
  current?: boolean
}

export const CAREER: CareerItem[] = [
  {
    period: '1年間',
    title: 'IT開発会社',
    icon: MdApartment,
    accent: 'var(--c-accent-1)',
    rows: [
      {
        label: '入社後',
        text: '入社後は、パソコンの環境構築やデータのバックアップなど、業務に必要なITの基礎を幅広く身につけました。入社して間もない時期には、Microsoftの担当者とのミーティングにも参加しました。',
      },
      {
        label: '前半6か月',
        id: 'skill-python',
        text: '最初の半年間は、Excelの基本操作から高度な機能までを学びました。その知識を活かして、PythonでExcel操作を自動化するシステムを開発しました。開発ではフローチャートを使って処理の流れを整理し、プログラムの内部の仕組みまで理解を深めました。',
      },
      {
        label: '後半6か月',
        id: 'skill-react',
        text: '後半の半年間は、フロントエンドにReact、バックエンドにPython（FastAPI）を使ったWebアプリケーションの開発に携わりました。私はフロントエンドを担当し、バックエンド担当のメンバーと連携しながら、AIを使って開発を進めました。詳細設計は初めての経験でしたが、上司の指導を受けながら取り組みました。この開発を通じて、要件定義、基本設計、詳細設計、実装まで、開発の工程を一通り経験しました。',
      },
    ],
  },
  {
    period: '現在',
    title: 'フリーランスとして活動',
    icon: MdRocketLaunch,
    accent: 'var(--c-accent-5)',
    text: 'これまでの経験を活かし、お客さまのホームページ制作を直接お受けしています。',
    current: true,
  },
]

export const PROMISES: Feature[] = [
  {
    icon: MdDescription,
    title: '先に見積書をお渡しします',
    text: '内容・金額・納期・お支払い時期を書面(メール)で確認し、ご納得いただいてから着手します。',
    accent: 'var(--c-accent-1)',
  },
  {
    icon: MdCheckCircle,
    title: '追加費用は先にご相談',
    text: '見積書にない費用を、あとから請求しません。内容を追加するときは、先に金額をお伝えします。',
    accent: 'var(--c-accent-2)',
  },
  {
    icon: MdCurrencyYen,
    title: 'お支払いはわかりやすく',
    text: '初期費用は手渡しまたはカード、月額はカードの自動決済。お支払い後は領収書を発行します。',
    accent: 'var(--c-accent-3)',
  },
  {
    icon: MdPerson,
    title: '顔の見える一人対応',
    text: '最初から最後まで同じ私が担当し、連絡先と事業者情報を公開します。',
    accent: 'var(--c-accent-4)',
  },
  {
    icon: MdMail,
    title: '個人情報は守ります',
    text: 'お預かりした情報は、ご返信とお見積りのためだけに使い、第三者に渡しません。',
    accent: 'var(--c-accent-5)',
  },
]

export const FLOW: Feature[] = [
  { icon: MdSms, title: 'ご相談', text: '目的やご予算、ご希望をうかがいます。', accent: 'var(--c-accent-1)' },
  { icon: MdDescription, title: 'お見積り', text: '内容と費用、納期をお伝えします。', accent: 'var(--c-accent-2)' },
  { icon: MdEdit, title: 'デザイン・制作', text: '途中で確認していただきながら進めます。', accent: 'var(--c-accent-3)' },
  { icon: MdCheckCircle, title: '確認・修正', text: '仕上がりをご確認いただき、修正します。', accent: 'var(--c-accent-4)' },
  { icon: MdRocketLaunch, title: '公開・サポート', text: '公開後のご質問にも対応します。', accent: 'var(--c-accent-5)' },
]
