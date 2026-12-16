precision mediump float;

varying vec3 vColor;
varying float vBrightness;
varying float vGlowStrength;

void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);

    if (d > 0.5) {
        discard;
    }

    float r2 = d * d;

    // 밝고 선명한 중심부
    float core = exp(-r2 * 100.0);

    // 중심부 주변의 빛
    float innerGlow = exp(-r2 * 28.0);

    // 넓고 부드러운 광륜
    float outerGlow = exp(-r2 * 8.0);

    // Point Sprite 경계에서 부드럽게 감소
    float edge = 1.0 - smoothstep(0.28, 0.5, d);

    // 중심부는 흰색에 가깝게 표현
    vec3 coreColor = mix(
        vColor,
        vec3(1.0),
        0.65
    );

    // 각 광도 성분의 합성
    vec3 light =
        coreColor * core * 0.95 +
        vColor * innerGlow * 0.55 +
        vColor * outerGlow * vGlowStrength * 0.35;

    light *= vBrightness * edge;

    gl_FragColor = vec4(
        light,
        1.0
    );
}