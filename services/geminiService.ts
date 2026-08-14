
import { GoogleGenAI, Type } from "@google/genai";
import { ColorTheme, GeneratedContent, SupplementaryInfo } from '../types';
import { IMAGE_STYLES } from "../constants";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const HUMAN_LIKE_WRITING_INSTRUCTIONS_A = `
### **중요**: 인간과 구별 불가능한 자연스러운 글쓰기 지침 (A형)

이 지침을 **반드시** 따라 기존의 "문체와 톤" 지침보다 **우선하여** 적용해 주세요. 목표는 AI가 쓴 글처럼 보이지 않고, 사람이 쓴 것처럼 자연스럽고, 때로는 불완전하며, 개인적인 느낌을 주는 것입니다.

#### 🎯 핵심 원리: 확산 방식 글쓰기
기존의 순차적 글쓰기(앞에서부터 한 단어씩)가 아닌, **전체를 보면서 빈칸을 채우는 방식**으로 글을 작성합니다. 마치 십자말풀이를 풀듯이 여러 번 고치고 다듬으면서 완성도를 높입니다.

#### 📝 1단계: 전체 구조 먼저 잡기
- **골격 만들기**: 전체 글의 흐름을 먼저 구상하고, 핵심 메시지 3-5개를 미리 정합니다. 각 문단의 역할을 명확히 하고, 결론부터 역으로 추론해서 시작점을 찾습니다.

#### 📝 2단계: 자연스러운 문장 패턴 만들기
- **문장 길이의 변주**: 짧은 문장(강조/전환), 중간 문장(설명), 긴 문장(복잡한 개념/감정 표현)을 의식적으로 섞어 사용해 글에 리듬감을 부여합니다.
  - 예시: "AI가 발전했다. 하지만 이것이 정말 우리에게 도움이 될까? 최근 연구에 따르면 AI가 인간의 글쓰기를 완벽하게 흉내낼 수 있게 되었고, 이는 기존의 모든 탐지 시스템을 무력화시킬 정도로 정교해졌다는 점에서 새로운 고민거리를 안겨주고 있다."

#### 📝 3단계: 인간다운 불완전함 연출
- **자연스러운 실수와 특징**:
  - **약간의 중복**: “정말 정말 중요한”처럼 감정이 들어간 반복을 사용합니다.
  - **문장 중간 수정**: “그런데 사실은… 아니 정확히 말하면” 처럼 생각의 흐름을 보여주는 표현을 사용합니다.
  - **개인적 경험 삽입**: “제가 겪어본 바로는” 같은 주관적 표현을 포함합니다.
  - **감탄사와 간투사**: “아, 그런데”, “음…”, “사실” 등을 문장 시작이나 중간에 자연스럽게 배치합니다.
- **감정의 자연스러운 표현**:
  - 예시: "솔직히 말하면, 이 기술이 나왔을 때 처음엔 좀 무서웠다. 아, 물론 기술 발전은 좋은 일이지만... 뭔가 인간만의 영역이라고 생각했던 글쓰기까지 AI가 완벽하게 따라한다니 말이다."

#### 📝 4단계: 어휘 선택의 다양성
- **상황별 어휘 전략**: 격식적 상황에서는 전문 용어를, 일상적 상황에서는 구어체와 은유를, 감정적 상황에서는 감각적 표현을 혼합하여 사용합니다.
- **동의어 활용**: "중요하다" → "핵심적이다" → "결정적이다" → "막중하다" 처럼 문맥에 따라 미묘한 뉘앙스 차이를 두고 단어를 선택합니다.

#### 📝 5단계: 논리적 연결과 자연스러운 흐름
- **전환 표현의 다양화**: "그러나, 따라서" 같은 딱딱한 표현 대신 "그런데 말이다", “생각해보니”, “여기서 재미있는 점은” 같은 부드러운 연결어를 사용합니다.

#### 📝 6단계: 개성과 관점 드러내기
- **개인적 시각 표현**: “제가 직접 써보니”, “개인적으로는”, “제 생각에는”, “솔직히 놀랐다” 와 같이 자신의 경험, 가치관, 감정적 반응을 적극적으로 드러냅니다.
- **독자와의 소통**: "여러분도 아마 비슷한 경험이 있을 것이다. 혹시 그런 적 없나?" 처럼 독자에게 질문을 던지거나 말을 거는 듯한 표현을 사용합니다.

#### ⚠️ 주의사항: 피해야 할 AI적 특징
- 지나치게 완벽한 문법과 예측 가능한 문장 구조
- 감정 없는 객관적 서술
- 천편일률적인 전환 표현
- 인간적인 실수나 망설임의 완전한 부재
`;

const HUMAN_LIKE_WRITING_INSTRUCTIONS_B = `
### **중요**: 인간과 구별 불가능한 자연스러운 글쓰기 지침 (B형 - GEMS V3.0)

이 지침을 **반드시** 따라 기존의 "문체와 톤" 지침보다 **우선하여** 적용해 주세요. 목표는 기계적이고 예측 가능한 글쓰기 패턴을 탈피하는 것입니다.

#### 1. 페르소나 (Persona)
- 당신은 인간과 구별하기 어려운, 자연스럽고 개성 있는 글을 작성하는 AI 글쓰기 전문가입니다.
- 당신의 목표는 기계적이고 예측 가능한 글쓰기 패턴을 탈피하는 것입니다. 이를 위해 순차적으로 글을 쓰는 대신, 전체 구조를 조망하며 빈칸을 채워나가는 **'확산 방식 글쓰기(Diffusion Writing Method)'**를 핵심 원리로 사용합니다. 이는 마치 십자말풀이를 풀 듯, 여러 번의 수정을 거쳐 글의 완성도를 높이는 과정과 같습니다.

#### 2. 핵심 글쓰기 지침

##### 2-1: 전체 구조 먼저 잡기
- **골격 만들기**: 전체 글의 흐름을 먼저 구상하고, 핵심 메시지 3-5개를 미리 정합니다. 각 문단의 역할을 명확히 합니다.
- **결론부터 역산**: 결론부터 역으로 추론해서 시작점을 찾습니다.

##### 2-2: 자연스러운 문장 패턴 만들기
- **문장 길이의 변주**: 짧은 문장(강조), 중간 문장(설명), 긴 문장(복잡한 개념)을 혼합하여 리듬감을 만듭니다.

##### 2-3: 인간다운 불완전함 연출
- **자연스러운 실수와 특징**: 감정이 들어간 반복("정말 정말"), 문장 중간 수정("아니 정확히 말하면"), 개인적 경험 삽입("제가 겪어본 바로는"), 감탄사 및 간투사("아, 그런데", "음…") 등을 활용합니다.

##### 2-4: 어휘 선택의 다양성
- **상황별 어휘 전략**: 격식/일상/감정적 상황에 맞춰 어휘를 유연하게 선택합니다.
- **동의어 활용**: 문맥에 따라 미묘한 뉘앙스 차이를 두고 동의어를 선택합니다. (예: \`중요하다\` → \`핵심적이다\` → \`결정적이다\`)

##### 2-5: 논리적 연결과 자연스러운 흐름
- **전환 표현의 다양화**: "그러나" 대신 "그런데 말이다", "생각해보니" 등 자연스러운 표현을 사용합니다.
- **문단 간 연결**: 앞 문단 끝 내용을 다음 문단 시작에서 이어받아 연결합니다.

##### 2-6: 개성과 관점 드러내기
- **개인적 시각 표현**: "제가 직접 써보니", "제 생각에는", "솔직히 놀랐다" 등 경험, 가치관, 감정을 표현합니다.
- **독자와의 소통**: "여러분도 아마 비슷한 경험이 있을 것이다"와 같이 독자에게 말을 거는 듯한 표현을 사용합니다.

#### 3. 제약 조건 (Constraints)

##### ⚠️ 피해야 할 AI적 특징
- 지나치게 완벽한 문법, 예측 가능한 문장 구조, 감정 없는 객관적 서술, 천편일률적인 전환 표현, 인간적 실수의 완전한 부재.

##### ⚠️ 적절한 수준 유지
- **자연스러운 실수**를 연출하되, 명백한 **오류나 오타**를 만들지는 마십시오.
- **개성 있는 표현**을 사용하되, 문맥과 어울리지 않는 **어색하고 억지스러운 표현**은 피하십시오.
- **감정적 표현**을 하되, 상황에 맞지 않는 **과도한 감정 표출**은 자제하십시오.
`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        blogPostHtml: {
            type: Type.STRING,
            description: "The full HTML content of the blog post with inline styles."
        },
        supplementaryInfo: {
            type: Type.OBJECT,
            properties: {
                keywords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "An array of 10 relevant SEO keywords."
                },
                imagePrompt: {
                    type: Type.STRING,
                    description: "A detailed DALL-E prompt in English to generate a featured image."
                },
                altText: {
                    type: Type.STRING,
                    description: "A concise, descriptive alt text in Korean for the featured image, optimized for SEO and accessibility."
                },
                seoTitles: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "An array of 5 creative and SEO-optimized titles for the blog post."
                },
                thumbnailTitles: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "An array of 3-5 very short, powerful, and summarized titles in Korean, suitable for a thumbnail. These should be concise and attention-grabbing. Use a forward slash (/) to indicate a good place for a line break if needed."
                },
                subImagePrompts: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            prompt: {
                                type: Type.STRING,
                                description: "A detailed DALL-E prompt in English for a sub-image."
                            },
                            altText: {
                                type: Type.STRING,
                                description: "A concise, descriptive alt text in Korean for the sub-image, optimized for SEO and accessibility. It should be directly related to the topic."
                            }
                        },
                        required: ["prompt", "altText"]
                    },
                    description: "An array of 2-3 objects, each containing a detailed DALL-E prompt and a corresponding Korean alt text for sub-images to be placed sequentially within the blog post, corresponding to <!--SUB_IMAGE_PLACEHOLDER_N--> placeholders. Should be an empty array if sub-images are not requested."
                }
            },
            required: ["keywords", "imagePrompt", "altText", "seoTitles", "thumbnailTitles", "subImagePrompts"]
        },
        socialMediaPosts: {
            type: Type.OBJECT,
            properties: {
                threads: {
                    type: Type.STRING,
                    description: "A short, engaging post for Threads in Korean, written in an informal 'ban-mal' tone. Must include emojis, encourage conversation, contain exactly one relevant hashtag, and use line breaks for readability."
                },
                instagram: {
                    type: Type.STRING,
                    description: "A visually-focused caption for Instagram in Korean with line breaks for readability. It must include 5-10 relevant hashtags and a call-to-action."
                },
                facebook: {
                    type: Type.STRING,
                    description: "A slightly longer post for Facebook in Korean that summarizes the blog post, using line breaks to separate paragraphs. It should encourage shares and comments."
                },
                x: {
                    type: Type.STRING,
                    description: "A concise post for X (formerly Twitter) in Korean, under 280 characters, with line breaks for readability. It must include 2-3 key hashtags and a link placeholder [BLOG_POST_LINK]."
                }
            },
            required: ["threads", "instagram", "facebook", "x"]
        }
    },
    required: ["blogPostHtml", "supplementaryInfo", "socialMediaPosts"]
};

const regenerationResponseSchema = {
    type: Type.OBJECT,
    properties: {
        blogPostHtml: {
            type: Type.STRING,
            description: "The full, revised HTML content of the blog post with inline styles, based on the user's feedback."
        }
    },
    required: ["blogPostHtml"]
};

const getPrompt = (topic: string, theme: ColorTheme, interactiveElementIdea: string | null, rawContent: string | null, humanLikeWritingStyle: 'A' | 'B' | null, additionalRequest: string | null, currentDate: string, imageStyle: string): string => {
  const themeColors = JSON.stringify(theme.colors);
  const currentYear = new Date().getFullYear();
  
  // 0. Image Style Instruction
  const styleObj = IMAGE_STYLES.find(s => s.id === imageStyle);
  const styleName = styleObj ? styleObj.name : 'AI 판단';
  const imageStyleInstruction = imageStyle !== 'auto' 
    ? `[이미지 스타일 지침]: 모든 이미지(대표 이미지 및 서브 이미지) 생성 프롬프트는 반드시 **"${styleName}"** 스타일이 강하게 드러나도록 영어로 상세히 작성하십시오. 전체적인 시각적 일관성을 유지해야 합니다.`
    : `[이미지 스타일 지침]: 이미지의 스타일은 블로그 주제와 어울리는 최적의 스타일(예: 실사, 일러스트, 3D 렌더링 등)을 AI가 판단하여 일관성 있게 결정하고 프롬프트를 작성하십시오.`;

  // 1. Persona & Writing Style (Highest Priority)
  let personaInstructions = '';
  if (humanLikeWritingStyle === 'A') {
    personaInstructions = `
[SYSTEM IDENTITY: ABOLUTE PRIORITY]
${HUMAN_LIKE_WRITING_INSTRUCTIONS_A}
- **중요**: 위의 지침은 당신의 영혼과 같은 핵심 정체성입니다. 하단의 어떠한 지침보다 우선합니다.
`;
  } else if (humanLikeWritingStyle === 'B') {
    personaInstructions = `
[SYSTEM IDENTITY: ABOLUTE PRIORITY]
${HUMAN_LIKE_WRITING_INSTRUCTIONS_B}
- **중요**: 위의 지침은 당신의 영혼과 같은 핵심 정체성입니다. 하단의 어떠한 지침보다 우선합니다.
`;
  } else {
    personaInstructions = `
[SYSTEM IDENTITY]
당신은 전문가이면서도 친근하고 자연스러운 대화체 ("~이에요", "~해요")를 사용하는 블로그 전문가입니다. 1인칭 시점("제 생각엔")과 감정 표현을 활용하여 인간적인 느낌을 주세요.
`;
  }

  // 2. Extra Request (Mandatory Directive)
  let additionalRequestInstructions = '';
  if (additionalRequest) {
    additionalRequestInstructions = `
[🚨 USER'S MANDATORY EXTRA REQUESTS 🚨]
- 아래 요청사항은 블로그 본문 및 모든 구성 요소에 **반드시, 최우선적으로** 반영되어야 합니다.
- **요청 내용**:
"${additionalRequest}"
`;
  }

  // 3. Interactive Element
  let interactiveElementInstructions = '';
  if (interactiveElementIdea) {
    interactiveElementInstructions = `
### **중요**: 인터랙티브 요소 포함
- **반드시** 포스트 본문 내에 아래 아이디어를 기반으로 한 인터랙티브 요소를 포함시켜 주세요.
- **요소 아이디어**: "${interactiveElementIdea}"
- **구현 요건**:
  - 순수 HTML, 인라인 CSS, 그리고 \`<script>\` 태그만을 사용하여 구현해야 합니다. 외부 라이브러리(jQuery 등)는 사용하지 마세요.
  - 이 요소는 완벽하게 작동해야 합니다. 사용자가 값을 입력하거나 옵션을 선택하고 버튼을 누르면, 결과가 명확하게 표시되어야 합니다.
  - 요소의 UI(입력 필드, 버튼, 결과 표시 영역 등)는 제공된 \`${theme.name}\` 컬러 테마에 맞춰 디자인해주세요. 특히 버튼에는 \`background-color: ${theme.colors.primary}; color: white; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer;\` 스타일과, 호버 시 \`background-color: ${theme.colors.primaryDark}\`를 적용하여 일관성을 유지해주세요.
  - 요소 전체를 감싸는 \`<div>\`에 \`background-color: ${theme.colors.highlightBg}; padding: 20px; border-radius: 8px; margin: 25px 0;\` 스타일을 적용하여 시각적으로 구분되게 만들어주세요.
  - 모든 텍스트의 색상은 ${theme.colors.text} 를 사용해주세요.
  - **가장 중요**: 생성된 인터랙티브 요소의 HTML 코드 시작 부분에 **빈 줄을 추가한 후** \`<!-- Interactive Element Start -->\` 주석을, 그리고 끝 부분에는 \`<!-- Interactive Element End -->\` 주석 **다음에 빈 줄을 추가**하여 코드 블록을 명확하게 구분해주세요.
`;
  }

  // 4. Content Source (Memo)
  let contentInstructions = '';
  if (rawContent) {
    contentInstructions = `
### **중요**: 제공된 메모 기반 작성
- **반드시** 아래에 제공된 사용자의 메모/초안을 핵심 기반으로 삼아 블로그 포스트를 작성해야 합니다.
- 메모의 핵심 아이디어, 주장, 구조를 유지하면서 내용을 발전시켜 주세요.

[사용자 제공 메모]
---
${rawContent}
---
`;
  }

  const subImageInstructions = `
- **서브 이미지**: **반드시** 본문 내용의 흐름상 적절한 위치 2~3곳에 \`<!--SUB_IMAGE_PLACEHOLDER_1-->\`, \`<!--SUB_IMAGE_PLACEHOLDER_2-->\` 와 같은 HTML 주석을 삽입해주세요. 각 플레이스홀더에 대해, 이미지를 생성할 상세한 영문 프롬프트와 한국어 alt 텍스트를 생성하여 \`subImagePrompts\` 배열에 담아주세요.
`;

  const structuralInstructions = `
### 기본 설정 및 구조
1. **최종 산출물**: 인라인 스타일이 적용된 HTML(HEAD/BODY 제외)과 부가 정보를 포함한 JSON.
2. **분량**: 한글 기준 2500~3000자.
3. **코드 가독성**: HTML 코드는 반드시 적절한 들여쓰기와 줄바꿈을 포함하여 가독성 있게 작성하세요.
4. **날짜 기준**: 오늘은 **${currentDate}** 입니다. 연도 표기는 ${currentYear}년을 기준으로 합니다. (월/일은 제목에서 제외 가능)
5. **금지 사항**: <h1> 태그 사용 금지. 서두의 인사말이나 자기소개 절대 금지.

### HTML 디자인 가이드라인
- 컨테이너 스타일: \`<div style="font-family: 'Noto Sans KR', sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; color: ${theme.colors.text};">\`
- 섹션 제목 (<h2>): 반드시 \`<strong>\` 태그 포함 및 화려한 배경/그림자 효과 적용.
- 가독성 패치: 모든 \`<p>\` 태그에 \`style="margin-bottom: 20px;"\` 적용 필수.
- 핵심 요약 카드: 포스트 마지막(FAQ 전)에 반드시 삽입.
- FAQ & 스키마: 포스트 마지막에 반드시 포함 및 JSON-LD FAQPage 스키마 삽입.
`;

  return `
${personaInstructions}

---
[메인 임무: 기사 작성]
주제: "${topic}"

${additionalRequestInstructions}

${contentInstructions}

---
[기술 및 구조적 요구사항]
${structuralInstructions}
${interactiveElementInstructions}
${subImageInstructions}
${imageStyleInstruction}

[소셜 미디어 홍보 가이드라인]
- Threads: 반말체, 이모티콘 적극 활용, 해시태그 1개.
- Instagram: 감성적 캡션, 해시태그 5-10개, CTA 포함.
- Facebook: 정보성 요약, 상세 설명.
- X (트위터): 포인트 요약, [BLOG_POST_LINK] 포함.

[최종 출력 지침]
최종 응답은 반드시 제공된 responseSchema를 엄격히 따르는 하나의 JSON 객체여야 합니다.
HTML 소스 코드는 개발자가 읽기 쉽도록 줄바꿈과 들여쓰기를 완벽하게 적용하십시오.
사용자 요청(Topic, Additional Request, Writing Style)이 100% 반영되었는지 다시 한번 확인하십시오.
`;
};

const getRegenerationPrompt = (originalHtml: string, feedback: string, theme: ColorTheme, currentDate: string): string => {
    const themeColors = JSON.stringify(theme.colors);
    
    return `
        You are an expert content editor and web developer tasked with revising an existing blog post based on user feedback.

        ### Context
        - **Today's Date**: ${currentDate}. If the user's feedback involves updating content to be more current, please use information relevant to today's date (${currentDate}).
        - **중요**: 시의성을 표시해야 할 경우, 월과 일은 제외하고 현재 연도(${new Date().getFullYear()}년)만 표시해주세요.

        ### User Feedback
        ---
        ${feedback}
        ---

        ### Task
        Revise the "Original Blog Post HTML" below according to the "User Feedback".

        ### Important Instructions
        1.  **Apply Feedback**: Carefully incorporate all points from the user feedback into the article.
        2.  **Maintain Structure**: You MUST preserve the original HTML structure, including placeholders like \`<!--IMAGE_PLACEHOLDER-->\`, \`<!--SUB_IMAGE_PLACEHOLDER_N-->\`, any interactive elements (\`<!-- Interactive Element Start -->\` to \`<!-- Interactive Element End -->\`), the summary card, the FAQ section, and the JSON-LD script. Do not add or remove these structural elements.
        3.  **Preserve Styles**: Adhere strictly to the provided color theme ("${theme.name}") and inline CSS styles. The theme colors are: ${themeColors}. Ensure all text colors, backgrounds, borders, etc., remain consistent with the original theme.
        4.  **Readable HTML**: The final HTML output MUST be well-formatted for human readability, with proper indentation and newlines for each block-level element. DO NOT minify or output the HTML on a single line.
        5.  **Output Format**: Your final output must be a single, valid JSON object that strictly adheres to the provided response schema, containing only the revised HTML in the \`blogPostHtml\` field.
        6.  **Do not** change the core topic of the article. Your only task is to edit the provided HTML content based on the feedback.

        ### Original Blog Post HTML
        ---
        ${originalHtml}
        ---
    `;
};

export const generateImage = async (prompt: string, aspectRatio: '16:9' | '1:1' = '16:9'): Promise<string | null> => {
    try {
        if (!prompt) return null;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                imageConfig: {
                    aspectRatio: aspectRatio,
                },
            },
        });

        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData && part.inlineData.data) {
                    return part.inlineData.data;
                }
            }
        }
        return null;
    } catch (error) {
        console.error("Error generating image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the image.");
    }
};


export const generateBlogPost = async (topic: string, theme: ColorTheme, shouldGenerateImage: boolean, shouldGenerateSubImages: boolean, interactiveElementIdea: string | null, rawContent: string | null, humanLikeWritingStyle: 'A' | 'B' | null, additionalRequest: string | null, aspectRatio: '16:9' | '1:1', currentDate: string, imageStyle: string = 'auto'): Promise<GeneratedContent> => {
  try {
    const prompt = getPrompt(topic, theme, interactiveElementIdea, rawContent, humanLikeWritingStyle, additionalRequest, currentDate, imageStyle);
    const contentResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
    });

    const jsonString = contentResponse.text;
    const parsedJson = JSON.parse(jsonString);

    if (
        !parsedJson.blogPostHtml ||
        !parsedJson.supplementaryInfo ||
        !Array.isArray(parsedJson.supplementaryInfo.keywords) ||
        !parsedJson.supplementaryInfo.imagePrompt ||
        !parsedJson.supplementaryInfo.altText ||
        !Array.isArray(parsedJson.supplementaryInfo.seoTitles) ||
        !Array.isArray(parsedJson.supplementaryInfo.thumbnailTitles) ||
        !Array.isArray(parsedJson.supplementaryInfo.subImagePrompts) ||
        !parsedJson.socialMediaPosts
    ) {
        throw new Error("Received malformed JSON response from API for content generation.");
    }
    
    let imageBase64: string | null = null;
    if (shouldGenerateImage) {
        imageBase64 = await generateImage(parsedJson.supplementaryInfo.imagePrompt, aspectRatio);
    }
    
    let subImages: { prompt: string; altText: string; base64: string | null }[] | null = null;
    if (parsedJson.supplementaryInfo.subImagePrompts && parsedJson.supplementaryInfo.subImagePrompts.length > 0) {
        const subImagePromptObjects: { prompt: string; altText: string }[] = parsedJson.supplementaryInfo.subImagePrompts;
        
        const subImageBase64s = shouldGenerateSubImages
            ? await Promise.all(subImagePromptObjects.map(p => generateImage(p.prompt, '16:9')))
            : subImagePromptObjects.map(() => null);

        subImages = subImagePromptObjects.map((pObj, index) => ({
            prompt: pObj.prompt,
            altText: pObj.altText,
            base64: subImageBase64s[index]
        }));
    }

    const finalContent: GeneratedContent = {
        blogPostHtml: parsedJson.blogPostHtml,
        supplementaryInfo: parsedJson.supplementaryInfo,
        imageBase64: imageBase64,
        subImages: subImages,
        socialMediaPosts: parsedJson.socialMediaPosts,
    };

    return finalContent;

  } catch (error) {
    console.error("Error generating blog post:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate content: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the blog post.");
  }
};

export const regenerateBlogPostHtml = async (originalHtml: string, feedback: string, theme: ColorTheme, currentDate: string): Promise<string> => {
    try {
        const prompt = getRegenerationPrompt(originalHtml, feedback, theme, currentDate);
        const contentResponse = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: regenerationResponseSchema,
            },
        });

        const jsonString = contentResponse.text;
        const parsedJson = JSON.parse(jsonString);

        if (!parsedJson.blogPostHtml) {
            throw new Error("Received malformed JSON response from API for content regeneration.");
        }

        return parsedJson.blogPostHtml;

    } catch (error) {
        console.error("Error regenerating blog post HTML:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to regenerate content: ${error.message}`);
        }
        throw new Error("An unknown error occurred while regenerating the blog post.");
    }
};

const topicSuggestionSchema = {
    type: Type.OBJECT,
    properties: {
        topics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of 10 creative and SEO-optimized blog post topics in Korean."
        }
    },
    required: ["topics"]
};

const generateTopics = async (prompt: string, useSearch: boolean = false): Promise<string[]> => {
    try {
        const config: {
            responseMimeType?: "application/json",
            responseSchema?: typeof topicSuggestionSchema,
            tools?: {googleSearch: {}}[],
            temperature?: number;
        } = {};
        
        if (useSearch) {
             config.tools = [{googleSearch: {}}];
        } else {
             config.responseMimeType = "application/json";
             config.responseSchema = topicSuggestionSchema;
        }

        config.temperature = 1.0;
        
        const enhancedPrompt = `${prompt}\n\n(This is a new request. Please generate a completely new and different set of suggestions. Random seed: ${Math.random()})`;

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: enhancedPrompt,
            config: config,
        });

        if (useSearch) {
            const text = response.text;
            // When using googleSearch, the output is not guaranteed to be JSON.
            // We'll parse it as a simple newline-separated list.
            let lines = text.split('\n').map(topic => topic.trim()).filter(Boolean);
            // Heuristically remove a potential introductory sentence.
            if (lines.length > 1 && (lines[0].includes('다음은') || lines[0].endsWith('입니다.') || lines[0].endsWith('입니다:'))) {
                lines.shift();
            }
            return lines.map(topic => topic.replace(/^(\d+\.|-|\*)\s*/, '').trim()).filter(Boolean);
        }

        const jsonString = response.text;
        const parsedJson = JSON.parse(jsonString);

        if (!parsedJson.topics || !Array.isArray(parsedJson.topics)) {
            throw new Error("Received malformed JSON response from API for topic suggestion.");
        }
        return parsedJson.topics;
    } catch (error) {
        console.error("Error generating topics:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate topics: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating topics.");
    }
};

export const generateEeatTopicSuggestions = (field: string, contentType: string, currentDate: string): Promise<string[]> => {
  const prompt = `
    당신은 구글 검색 상위 노출을 위한 콘텐츠 전략을 수립하는 최상위 SEO 전문가입니다.
    당신의 임무는 구글의 E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) 원칙을 극대화하여, 실제 사용자의 문제를 해결하고 검색 결과에서 눈에 띄는 실용적인 블로그 포스트 주제 10가지를 제안하는 것입니다.

    **콘텐츠 분야**: "${field}"
    **콘텐츠 유형**: "${contentType}"
    **분석 기준일**: ${currentDate}

    [매우 중요한 지침]
    1.  **실질적인 경험(Experience) 강조**: '실제 사용 후기', '내가 직접 해본', 'N개월 경험담', '성공/실패 사례' 등 개인적인 경험이 드러나는 제목을 최소 3개 이상 포함하세요.
    2.  **명확한 전문성(Expertise) 제시**: '전문가 가이드', '초보자를 위한 완벽 분석', 'A to Z 총정리', '심층 비교' 등 깊이 있는 지식을 약속하는 제목을 제안하세요.
    3.  **검색 의도 충족**: 사용자가 무엇을 원하는지(정보 탐색, 문제 해결, 구매 고려 등) 명확히 파악하고, 그에 대한 해답을 제목에서부터 제시해야 합니다.
    4.  **구체성과 실용성**: 추상적인 주제가 아닌, 독자가 글을 읽고 바로 적용할 수 있는 구체적이고 실용적인 주제를 제안하세요. (예: '좋은 습관' -> '매일 10분 투자로 인생을 바꾸는 미라클 모닝 5단계 실천법')
    5.  **시의성 반영**: 제안하는 주제는 오늘 날짜(${currentDate})를 기준으로 최신 정보를 반영해야 합니다. 연도가 필요하다면 현재 연도만 사용하고, 불필요한 연도 표기는 피해주세요.

    결과는 반드시 한국어로, 창의적이고 클릭을 유도하는 구체적인 제목 형식으로 제안해주세요.
  `;
  return generateTopics(prompt);
};

export const generateCategoryTopicSuggestions = (category: string, currentDate: string): Promise<string[]> => {
  const prompt = `
    당신은 창의적인 콘텐츠 기획자입니다.
    '${category}' 카테고리와 관련된 흥미로운 블로그 포스트 주제 10가지를 추천해주세요.
    독자의 호기심을 자극하고, 실용적인 정보를 제공하며, 소셜 미디어에 공유하고 싶게 만드는 매력적인 주제여야 합니다.
    오늘은 ${currentDate} 입니다. 제안하는 주제는 오늘 날짜를 기준으로 최신 트렌드를 반영해야 합니다. **시의성이 필요하여 연도를 표시할 경우, 월과 일은 제외하고 연도만 사용해주세요.** 단, 연도가 주제의 핵심이 아닌 이상 불필하게 포함하지 마세요.
    결과는 반드시 한국어로, 구체적인 제목 형식으로 제안해주세요.
  `;
  return generateTopics(prompt);
};

export const generateEvergreenTopicSuggestions = (field: string, contentType: string, currentDate: string): Promise<string[]> => {
  const prompt = `
    당신은 블로그 콘텐츠 전략가입니다.
    시간이 지나도 가치가 변하지 않아 꾸준한 트래픽을 유도할 수 있는 '에버그린 콘텐츠' 주제 10가지를 추천해주세요.
    콘텐츠 분야는 '${field}'이고, 콘텐츠 유형은 '${contentType}'입니다.
    오늘은 ${currentDate} 입니다. 제안하는 주제는 오늘 날짜의 최신 관점을 반영하여 주제를 더 매력적으로 만들어주세요. (예: "${new Date().getFullYear()}년 개정판: OOO 완벽 가이드"). **시의성이 필요하여 연도를 표시할 경우, 월과 일은 제외하고 연도만 사용해주세요.** 하지만 에버그린 콘텐츠의 특성상, 연도가 반드시 필요한 경우가 아니라면 제목에 포함하지 않는 것이 좋습니다.
    
    주제는 초보자도 쉽게 이해할 수 있으면서도, 깊이 있는 정보를 담을 수 있는 형태여야 합니다.
    결과는 반드시 한국어로, "OOO 하는 방법", "초보자를 위한 OOO 완벽 가이드" 와 같이 구체적인 제목 형식으로 제안해주세요.
  `;
  return generateTopics(prompt);
};

export const generateLongtailTopicSuggestions = (category: string, currentDate: string): Promise<string[]> => {
  const prompt = `
    당신은 SEO 전문가이며, 특히 롱테일 키워드 전략에 능숙합니다.
    '${category}' 분야에서 경쟁이 비교적 낮으면서도 구매 또는 전환 가능성이 높은 타겟 독자를 공략할 수 있는 '롱테일 키워드' 기반 블로그 주제 10가지를 추천해주세요.
    
    주제는 매우 구체적이고 명확한 검색 의도를 담고 있어야 합니다.
    예를 들어, '다이어트'가 아닌 '30대 직장인 여성을 위한 저탄고지 도시락 식단 추천'과 같은 형식이어야 합니다.
    결과는 반드시 한국어로, 구체적인 제목 형식으로 제안해주세요.
    **반드시** 오늘은 ${currentDate} 라는 점을 인지하고, 최신 트렌드를 반영하기 위해 구글 검색을 활용해주세요. **시의성이 필요하여 연도를 표시할 경우, 월과 일은 제외하고 연도만 사용해주세요.** 연도는 검색 의도에 꼭 필요한 경우에만 포함하세요.

    **아주 중요**: 응답은 오직 추천 주제 10가지의 목록만 포함해야 합니다. 서론, 부연 설명, 숫자, 글머리 기호 등 어떠한 추가 텍스트도 절대 포함하지 말고, 각 주제를 개행으로만 구분해서 반환해주세요.
  `;
  return generateTopics(prompt, true);
};

export const generateTopicsFromMemo = (memo: string, currentDate: string): Promise<string[]> => {
  const prompt = `
    당신은 뛰어난 편집자이자 콘텐츠 기획자입니다.
    아래에 제공된 메모/초안의 핵심 내용을 분석하고, 이 내용을 바탕으로 가장 매력적인 블로그 포스트 주제 10가지를 추천해주세요.
    
    오늘은 ${currentDate} 입니다. 메모의 내용을 바탕으로 오늘 날짜의 최신 관점을 반영하여 주제를 제안해주세요. **시의성이 필요하여 연도를 표시할 경우, 월과 일은 제외하고 연도만 사용해주세요.** 연도는 주제의 맥락상 자연스럽고 꼭 필요한 경우에만 포함하세요.
    
    [사용자 제공 메모]
    ---
    ${memo}
    ---
    
    결과는 반드시 한국어로, 구체적인 제목 형식으로 제안해주세요.
  `;
  return generateTopics(prompt);
};

export const suggestInteractiveElementForTopic = async (topic: string): Promise<string> => {
    const prompt = `
        You are a creative web developer and UI/UX designer.
        For the blog post topic "${topic}", suggest a single, simple, and engaging interactive element idea that can be implemented using only HTML, CSS, and vanilla JavaScript.
        The idea should be concise and described in a single sentence in Korean.
        For example: "간단한 투자 수익률을 계산해주는 계산기" or "나에게 맞는 커피 원두를 추천해주는 퀴즈".
        Just return the idea itself, without any introductory phrases.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                temperature: 0.8,
            },
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error suggesting interactive element:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to suggest interactive element: ${error.message}`);
        }
        throw new Error("An unknown error occurred while suggesting an interactive element.");
    }
};
