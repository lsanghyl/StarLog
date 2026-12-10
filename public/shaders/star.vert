attribute vec3 aPosition;
attribute vec3 aColor;
attribute float aMagnitude;

uniform mat4 uView;
uniform mat4 uProjection;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vBrightness;

void main() {
    gl_Position =
        uProjection * uView * vec4(aPosition, 1.0);

    float flux = pow(10.0, -0.4 * aMagnitude);

    float size = clamp(
        2.0 + 5.0 * pow(flux, 0.3),
        2.0,
        16.0
    );

    gl_PointSize = size * uPixelRatio;

    vColor = aColor;

    vBrightness = clamp(
        0.25 + 1.2 * pow(flux, 0.35),
        0.25,
        1.0
    );
}