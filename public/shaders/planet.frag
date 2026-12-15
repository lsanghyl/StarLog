precision mediump float;

uniform sampler2D uTexture;
uniform vec3 uLightDirection;
uniform vec3 uCameraPosition;

uniform float uAmbient;
uniform float uDiffuse;
uniform float uSpecular;
uniform float uShininess;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vTexCoord;

void main() {
    vec3 textureColor =
        texture2D(uTexture, vTexCoord).rgb;

    vec3 N = normalize(vNormal);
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

    vec3 color = ambient + diffuse + specular;

    gl_FragColor = vec4(color, 1.0);
}