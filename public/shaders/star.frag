precision mediump float;

varying vec3 vColor;
varying float vBrightness;

void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);

    if (d > 0.5) {
        discard;
    }

    float core = exp(-d * d * 24.0);
    float glow = exp(-d * d * 7.0);

    float edge = 1.0 - smoothstep(0.3, 0.5, d);

    float alpha =
        (core * 0.85 + glow * 0.35)
        * vBrightness
        * edge;

    gl_FragColor = vec4(
        vColor,
        clamp(alpha, 0.0, 1.0)
    );
}