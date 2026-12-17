precision mediump float;

uniform vec3 uCameraPosition;
uniform vec3 uLightDirection;

varying vec3 vPosition;
varying vec3 vNormal;

void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCameraPosition - vPosition);
    vec3 L = normalize(uLightDirection);

    // Fresnel Effect
    float fresnel = pow(
        1.0 - abs(dot(N, V)),
        3.0
    );

    // Day and night transition
    float daylight = smoothstep(
        -0.25,
        0.65,
        dot(N, L)
    );

    float intensity =
        fresnel * (0.08 + 0.92 * daylight);

    vec3 atmosphereColor =
        vec3(0.18, 0.48, 1.0);

    gl_FragColor = vec4(
        atmosphereColor,
        intensity
    );
}