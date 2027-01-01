# 우리 바둑판

아이와 함께 두고 배우는 한국어 바둑 웹 앱입니다. 컴퓨터(30급부터 9단)와 혼자 두거나 한 화면에서 둘이 둘 수 있고, 그림 문제와 음성으로 바둑을 배웁니다.

## 아이패드나 아이폰에서 쓰기

1. Safari로 https://ingoo13-blip.github.io/baduk-app/ 를 엽니다.
2. 공유 단추를 누르고 "홈 화면에 추가"를 고릅니다. 이때 이름을 바꿀 수 있습니다.
3. 처음 한 번은 와이파이에서 1~2분 열어 두면 목소리와 바둑 두뇌(약 25MB)가 저장되어, 그다음부터는 인터넷 없이도 열립니다.

첫 화면의 이름은 어른 안내의 "바둑판 이름"에서 바꿀 수 있습니다. 이름과 기록은 그 기기에만 저장됩니다.

## 쓴 것

- 바둑 두뇌: [KataGo](https://github.com/lightvector/KataGo) 신경망 (David J Wu, `NET-LICENSE.txt`)
- 음성: 사람이 아니라 [Qwen3-TTS](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice)로 만든 AI 음성 (Apache 2.0)
- 글꼴: Jua, Noto Sans KR (SIL Open Font License, `fonts/`)

빌드가 필요 없는 정적 웹 앱입니다. `python3 -m http.server`로도 열 수 있습니다.
