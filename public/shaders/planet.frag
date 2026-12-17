precision mediump float;

uniform sampler2D uTexture;
uniform sampler2D uNormalMap;

uniform bool uUseNormalMap;
uniform float uNormalStrength;

uniform vec3 uLightDirection;
uniform vec3 uCameraPosition;

uniform float uAmbient;
uniform float uDiffuse;
uniform float uSpecular;
uniform float uShininess;

uniform sampler2D uNightTexture;
uniform bool uUseNightLights;
uniform float uNightStrength;

uniform bool uUseEclipse;
uniform bool uIsMoon;
uniform vec3 uOccluderPosition;
uniform float uOccluderRadius;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec3 vTangent;
varying vec3 vBitangent;
varying vec2 vTexCoord;

float calculateShadow(vec3 position, vec3 lightDirection) {
    if (!uUseEclipse) {
        return 1.0;
    }

    vec3 toOccluder =
        uOccluderPosition - position;

    float distanceAlongLight =
        dot(toOccluder, lightDirection);

    // 가리는 객체가 광원 반대편에 있는 경우
    if (distanceAlongLight <= 0.0) {
        return 1.0;
    }

    vec3 perpendicular =
        toOccluder -
        distanceAlongLight * lightDirection;

    float distanceToRay =
        length(perpendicular);

    // 태양의 각크기를 근사한 반영 영역
    float penumbra =
        distanceAlongLight * 0.035;

    float innerRadius =
        max(uOccluderRadius - penumbra, 0.0);

    float outerRadius =
        uOccluderRadius + penumbra;

    return smoothstep(
        innerRadius,
        outerRadius,
        distanceToRay
    );
}

void main() {
    vec3 textureColor =
        texture2D(uTexture, vTexCoord).rgb;

    vec3 N = normalize(vNormal);

    if (uUseNormalMap) {
        // 보간된 접선 벡터 직교화
        vec3 T = normalize(
            vTangent - dot(vTangent, N) * N
        );

        // 기존 UV 방향에 맞춰 Bitangent 복원
        vec3 B = normalize(cross(N, T));

        if (dot(B, vBitangent) < 0.0) {
            B = -B;
        }

        // Tangent Space -> World Space
        mat3 TBN = mat3(T, B, N);

        // RGB [0, 1] -> Normal [-1, 1]
        vec3 mappedNormal =
            texture2D(uNormalMap, vTexCoord).rgb
            * 2.0 - 1.0;

        // 표면 굴곡 강도 조절
        mappedNormal.xy *= uNormalStrength;

        N = normalize(
            TBN * normalize(mappedNormal)
        );
    }

    vec3 L = normalize(uLightDirection);
    vec3 V = normalize(uCameraPosition - vPosition);
    vec3 R = reflect(-L, N);

    // Ambient
    vec3 ambient = uAmbient * textureColor;

    // Diffuse
    float diff = max(dot(N, L), 0.0);
    vec3 diffuse = uDiffuse * diff * textureColor;

    // Specular
    float spec = 0.0;

    if (diff > 0.0) {
        spec = pow(
            max(dot(R, V), 0.0),
            uShininess
        );
    }

    vec3 specular = vec3(uSpecular * spec);

    float shadow =
        calculateShadow(vPosition, L);

    vec3 color =
        ambient * mix(0.25, 1.0, shadow) +
        shadow * (diffuse + specular);

    // 개기월식의 붉은색 조명 근사
    if (uUseEclipse && uIsMoon) {
        float eclipseFactor = 1.0 - shadow;

        vec3 redLight =
            textureColor *
            vec3(0.65, 0.10, 0.035) *
            eclipseFactor *
            0.65;

        color += redLight;
    }

    // Emissive night lights
    if (uUseNightLights) {
        vec3 geometricNormal = normalize(vNormal);

        float sunAngle = dot(geometricNormal, L);

        float nightFactor =
            1.0 - smoothstep(-0.2, 0.1, sunAngle);

        vec3 nightColor =
            texture2D(uNightTexture, vTexCoord).rgb;

        vec3 emissive =
            nightColor * nightFactor * uNightStrength;

        color += emissive;
    }

    gl_FragColor = vec4(color, 1.0);
}