export const storageKey = 'three-story-controls.lighthouse.v1'
export const overview = {
  title: '島の全景',
  caption:
    '岩に囲まれた小さな島に、赤と白の灯台が立っています。島の建物やラベル、目次を選ぶと、その場所を近くで見られます。',
  target: 'island',
  position: [5.8, 8.9, 15.6],
  color: 'amber',
}
export const defaults = [
  {
    title: '灯室',
    caption:
      '赤い屋根の下で、灯りがガラス越しに海を照らします。灯室をぐるりと囲む細い手すりの内側が、点検用の通路です。',
    target: 'lamp',
    position: [0.8, 6.65, 3.6],
    anchor: [-0.35, 0, 0.2],
    side: 'left',
    color: 'amber',
    visible: true,
  },
  {
    title: '灯台守の家',
    caption: '灯台の足元にあるのが、灯台守の家です。窓から暖かな光が漏れ、玄関からは短い石畳の道が灯台へ続いています。',
    target: 'house',
    position: [4.8, 3.95, 4.44],
    anchor: [0.61, 0.55, 0.38],
    side: 'right',
    color: 'mint',
    visible: true,
  },
  {
    title: '船着き場',
    caption: '木の桟橋の脇に、赤い小舟が浮かんでいます。桟橋の先から岩場の階段を上ると、灯台と家を結ぶ道に出ます。',
    target: 'dock',
    position: [-2.65, 3.5, 8.8],
    anchor: [0.46, 0.05, 0.54],
    side: 'right',
    color: 'sky',
    visible: true,
  },
]
