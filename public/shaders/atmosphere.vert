attribute vec3 aPosition;
attribute vec3 aNormal;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat3 uNormalMatrix;

varying vec3 vPosition;
varying vec3 vNormal;

void main() {
    vec4 worldPosition =
        uModel * vec4(aPosition, 1.0);

    vPosition = worldPosition.xyz;
    vNormal = normalize(uNormalMatrix * aNormal);

    gl_Position =
        uProjection *
        uView *
        worldPosition;
}