attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aTangent;
attribute vec3 aBitangent;
attribute vec2 aTexCoord;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;
uniform mat3 uNormalMatrix;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec3 vTangent;
varying vec3 vBitangent;
varying vec2 vTexCoord;

void main() {
    vec4 worldPosition =
        uModel * vec4(aPosition, 1.0);

    vPosition = worldPosition.xyz;

    vNormal = normalize(
        uNormalMatrix * aNormal
    );

    vTangent = normalize(
        mat3(uModel) * aTangent
    );

    vBitangent = normalize(
        mat3(uModel) * aBitangent
    );

    vTexCoord = aTexCoord;

    gl_Position =
        uProjection *
        uView *
        worldPosition;
}