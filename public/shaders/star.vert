attribute vec3 aPosition;
attribute vec3 aColor;
attribute float aMagnitude;

uniform mat4 uView;
uniform mat4 uProjection;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vBrightness;
varying float vGlowStrength;

void main() {
    gl_Position =
        uProjection * uView * vec4(aPosition, 1.0);

    // 겉보기 등급을 상대 광도로 변환
    float flux = pow(10.0, -0.4 * aMagnitude);

    // 밝은 별일수록 큰 Point Sprite 사용
    float size = clamp(
        2.5 + 10.0 * pow(flux, 0.4),
        3.0,
        26.0
    );

    gl_PointSize = size * uPixelRatio;

    // B-V 색지수 기반 색상 유지
    vColor = aColor;

    // 상대 광도에 따른 밝기 조절
    vBrightness = clamp(
        0.25 + 1.3 * pow(flux, 0.4),
        0.25,
        1.0
    );

    // 밝은 별에 더 강한 광륜 적용
    vGlowStrength = clamp(
        pow(flux, 0.5),
        0.0,
        1.0
    );
}