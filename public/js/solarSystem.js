import { createSphere } from "./sphere.js";

function rotationZ(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);

    return new Float32Array([
        c, s, 0, 0,
        -s, c, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
    ]);
}

function normalMatrix(model) {
    const scaleSquared =
        model[0] * model[0] +
        model[1] * model[1] +
        model[2] * model[2];

    return new Float32Array([
        model[0] / scaleSquared,
        model[1] / scaleSquared,
        model[2] / scaleSquared,

        model[4] / scaleSquared,
        model[5] / scaleSquared,
        model[6] / scaleSquared,

        model[8] / scaleSquared,
        model[9] / scaleSquared,
        model[10] / scaleSquared
    ]);
}

export class SolarSystem {
    constructor(renderer) {
        this.renderer = renderer;
        this.gl = renderer.gl;

        this.earthAngle = 0;
        this.moonAngle = 0;

        this.earthRadius = 2.0;
        this.moonRadius = 0.55;
        this.orbitRadius = 5.5;

        this.paused = false;
        this.showGuides = true;
        this.useNormalMap = true;
        this.normalStrength = 3.0;   
        this.showAtmosphere = true;
        this.atmosphereScale = 1.025;

        this.showNightLights = true;
        this.nightStrength = 1.5;          
 
        this.showEclipse = true;
        this.lightDirection = normalize([1, 0, 1]);        
    }

    createBuffer(data, target) {
        const gl = this.gl;
        const buffer = gl.createBuffer();

        gl.bindBuffer(target, buffer);
        gl.bufferData(target, data, gl.STATIC_DRAW);

        return buffer;
    }

    loadTexture(url) {
        const gl = this.gl;

        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => {
                const texture = gl.createTexture();

                gl.bindTexture(gl.TEXTURE_2D, texture);

                gl.pixelStorei(
                    gl.UNPACK_FLIP_Y_WEBGL,
                    true
                );

                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    image
                );

                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_MIN_FILTER,
                    gl.LINEAR
                );

                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_MAG_FILTER,
                    gl.LINEAR
                );

                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_WRAP_S,
                    gl.CLAMP_TO_EDGE
                );

                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_WRAP_T,
                    gl.CLAMP_TO_EDGE
                );

                gl.pixelStorei(
                    gl.UNPACK_FLIP_Y_WEBGL,
                    false
                );

                resolve(texture);
            };

            image.onerror = () => {
                reject(
                    new Error(`Texture load failed: ${url}`)
                );
            };

            image.src = url;
        });
    }

    async init() {
        const gl = this.gl;

        const responses = await Promise.all([
            fetch("./shaders/planet.vert"),
            fetch("./shaders/planet.frag")
        ]);

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to load planet shaders.");
        }

        const [vertexSource, fragmentSource] =
            await Promise.all(
                responses.map(response => response.text())
            );

        this.program = this.renderer.createProgram(
            vertexSource,
            fragmentSource
        );

        const sphere = createSphere(64, 64);

        this.positionBuffer = this.createBuffer(
            sphere.positions,
            gl.ARRAY_BUFFER
        );

        this.normalBuffer = this.createBuffer(
            sphere.normals,
            gl.ARRAY_BUFFER
        );

        this.tangentBuffer = this.createBuffer(
            sphere.tangents,
            gl.ARRAY_BUFFER
        );

        this.bitangentBuffer = this.createBuffer(
            sphere.bitangents,
            gl.ARRAY_BUFFER
        );

        this.texCoordBuffer = this.createBuffer(
            sphere.texCoords,
            gl.ARRAY_BUFFER
        );

        this.indexBuffer = this.createBuffer(
            sphere.indices,
            gl.ELEMENT_ARRAY_BUFFER
        );

        this.indexCount = sphere.indices.length;

        this.locations = {
            position: gl.getAttribLocation(
                this.program, "aPosition"
            ),

            normal: gl.getAttribLocation(
                this.program, "aNormal"
            ),

            tangent: gl.getAttribLocation(
                this.program, "aTangent"
            ),

            bitangent: gl.getAttribLocation(
                this.program, "aBitangent"
            ),

            texCoord: gl.getAttribLocation(
                this.program, "aTexCoord"
            ),

            model: gl.getUniformLocation(
                this.program, "uModel"
            ),

            view: gl.getUniformLocation(
                this.program, "uView"
            ),

            projection: gl.getUniformLocation(
                this.program, "uProjection"
            ),

            normalMatrix: gl.getUniformLocation(
                this.program, "uNormalMatrix"
            ),

            texture: gl.getUniformLocation(
                this.program, "uTexture"
            ),

            normalMap: gl.getUniformLocation(
                this.program, "uNormalMap"
            ),

            useNormalMap: gl.getUniformLocation(
                this.program, "uUseNormalMap"
            ),

            normalStrength: gl.getUniformLocation(
                this.program, "uNormalStrength"
            ),

             nightTexture: gl.getUniformLocation(
                this.program, "uNightTexture"
            ),

            useNightLights: gl.getUniformLocation(
                this.program, "uUseNightLights"
            ),

            nightStrength: gl.getUniformLocation(
                this.program, "uNightStrength"
            ),

            useEclipse: gl.getUniformLocation(
                this.program, "uUseEclipse"
            ),

            isMoon: gl.getUniformLocation(
                this.program, "uIsMoon"
            ),

            occluderPosition: gl.getUniformLocation(
                this.program, "uOccluderPosition"
            ),

            occluderRadius: gl.getUniformLocation(
                this.program, "uOccluderRadius"
            ),

            lightDirection: gl.getUniformLocation(
                this.program, "uLightDirection"
            ),

            cameraPosition: gl.getUniformLocation(
                this.program, "uCameraPosition"
            ),

            ambient: gl.getUniformLocation(
                this.program, "uAmbient"
            ),

            diffuse: gl.getUniformLocation(
                this.program, "uDiffuse"
            ),

            specular: gl.getUniformLocation(
                this.program, "uSpecular"
            ),

            shininess: gl.getUniformLocation(
                this.program, "uShininess"
            )
        };

        [
            this.earthTexture,
            this.moonTexture,
            this.earthNormalMap,
            this.earthNightTexture
        ] = await Promise.all([
            this.loadTexture("./textures/earth_texture.png"),
            this.loadTexture("./textures/moon_texture.png"),
            this.loadTexture("./textures/earth_normal.png"),
            this.loadTexture("./textures/earth_night.jpg")
        ]);

        await this.initAtmosphere();

        this.initGuides();
        console.log("Earth-Moon system initialized.");
    }

    async initAtmosphere() {
        const gl = this.gl;

        const responses = await Promise.all([
            fetch("./shaders/atmosphere.vert"),
            fetch("./shaders/atmosphere.frag")
        ]);

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to load atmosphere shaders.");
        }

        const [vertexSource, fragmentSource] =
            await Promise.all(
                responses.map(response => response.text())
            );

        this.atmosphereProgram =
            this.renderer.createProgram(
                vertexSource,
                fragmentSource
            );

        const program = this.atmosphereProgram;

        this.atmosphereLocations = {
            position: gl.getAttribLocation(
                program, "aPosition"
            ),

            normal: gl.getAttribLocation(
                program, "aNormal"
            ),

            model: gl.getUniformLocation(
                program, "uModel"
            ),

            view: gl.getUniformLocation(
                program, "uView"
            ),

            projection: gl.getUniformLocation(
                program, "uProjection"
            ),

            normalMatrix: gl.getUniformLocation(
                program, "uNormalMatrix"
            ),

            cameraPosition: gl.getUniformLocation(
                program, "uCameraPosition"
            ),

            lightDirection: gl.getUniformLocation(
                program, "uLightDirection"
            )
        };
    }

    initGuides() {
        const gl = this.gl;

        const orbitVertices = [];
        const segments = 180;

        // Moon orbital path
        for (let i = 0; i < segments; i++) {
            const angle =
                i * 2 * Math.PI / segments;

            orbitVertices.push(
                this.orbitRadius * Math.cos(angle),
                0,
                this.orbitRadius * Math.sin(angle)
            );
        }

        this.orbitBuffer = this.createBuffer(
            new Float32Array(orbitVertices),
            gl.ARRAY_BUFFER
        );

        this.orbitVertexCount = segments;

        // Earth's tilted rotation axis
        const tilt = 23.44 * Math.PI / 180;
        const axisLength = 2.8;

        this.axisBuffer = this.createBuffer(
            new Float32Array([
                axisLength * Math.sin(tilt),
                -axisLength * Math.cos(tilt),
                0,

                -axisLength * Math.sin(tilt),
                axisLength * Math.cos(tilt),
                0
            ]),
            gl.ARRAY_BUFFER
        );

        // Direction toward the light source
        const light = this.lightDirection;

        this.lightBuffer = this.createBuffer(
            new Float32Array([
                light[0] * 2.3,
                light[1] * 2.3,
                light[2] * 2.3,

                light[0] * 5,
                light[1] * 5,
                light[2] * 5
            ]),
            gl.ARRAY_BUFFER
        );
    }

    renderGuides(camera) {
        if (!this.showGuides) return;

        const gl = this.gl;
        const renderer = this.renderer;
        const loc = renderer.lineLocations;

        gl.useProgram(renderer.lineProgram);

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);

        gl.blendFunc(
            gl.SRC_ALPHA,
            gl.ONE_MINUS_SRC_ALPHA
        );

        gl.depthMask(false);

        const aspect =
            renderer.canvas.width /
            renderer.canvas.height;

        gl.uniformMatrix4fv(
            loc.view,
            false,
            camera.getViewMatrix()
        );

        gl.uniformMatrix4fv(
            loc.projection,
            false,
            camera.getProjectionMatrix(aspect)
        );

        gl.enableVertexAttribArray(loc.position);

        const drawGuide = (
            buffer, mode, count, color
        ) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

            gl.vertexAttribPointer(
                loc.position,
                3, gl.FLOAT, false, 0, 0
            );

            gl.uniform4fv(loc.color, color);

            gl.drawArrays(mode, 0, count);
        };

        // Moon orbit: blue
        drawGuide(
            this.orbitBuffer,
            gl.LINE_LOOP,
            this.orbitVertexCount,
            [0.35, 0.55, 0.85, 0.55]
        );

        // Earth axis: white
        drawGuide(
            this.axisBuffer,
            gl.LINES,
            2,
            [0.85, 0.90, 1.0, 0.8]
        );

        // Sun direction: yellow
        drawGuide(
            this.lightBuffer,
            gl.LINES,
            2,
            [1.0, 0.75, 0.25, 0.8]
        );

        gl.disableVertexAttribArray(loc.position);

        gl.depthMask(true);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    }

    demonstrateSolarEclipse() {
        this.moonAngle = Math.atan2(
            -this.lightDirection[2],
            this.lightDirection[0]
        );

        this.showEclipse = true;
        this.paused = true;
    }

    demonstrateLunarEclipse() {
        this.moonAngle = Math.atan2(
            -this.lightDirection[2],
            this.lightDirection[0]
        ) + Math.PI;

        this.showEclipse = true;
        this.paused = true;
    }

    update(deltaTime) {
        if (this.paused) return;

        this.earthAngle += deltaTime * 0.35;
        this.moonAngle += deltaTime * 0.12;
    }

    bindAttribute(buffer, location, size) {
        const gl = this.gl;

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(location);

        gl.vertexAttribPointer(
            location,
            size,
            gl.FLOAT,
            false,
            0,
            0
        );
    }

    drawPlanet(
        model,
        texture,
        specular,
        useNormalMap = false,
        useNightLights = false,
        isMoon = false,
        occluderPosition = [0, 0, 0],
        occluderRadius = 0
    ) {
        const gl = this.gl;
        const loc = this.locations;

        gl.uniformMatrix4fv(
            loc.model,
            false,
            model
        );

        gl.uniformMatrix3fv(
            loc.normalMatrix,
            false,
            normalMatrix(model)
        );

        gl.uniform1f(loc.specular, specular);

        // 기본 컬러 텍스처
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(loc.texture, 0);

        // Normal Map 텍스처
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(
            gl.TEXTURE_2D,
            this.earthNormalMap
        );

        gl.uniform1i(loc.normalMap, 1);

        gl.uniform1i(
            loc.useNormalMap,
            useNormalMap ? 1 : 0
        );

        gl.uniform1f(
            loc.normalStrength,
            this.normalStrength
        );

        // Night lights texture
        gl.activeTexture(gl.TEXTURE2);

        gl.bindTexture(
            gl.TEXTURE_2D,
            this.earthNightTexture
        );

        gl.uniform1i(loc.nightTexture, 2);

        gl.uniform1i(
            loc.useNightLights,
            useNightLights ? 1 : 0
        );

        gl.uniform1f(
            loc.nightStrength,
            this.nightStrength
        );

        // Eclipse shadow parameters
        gl.uniform1i(
            loc.useEclipse,
            this.showEclipse ? 1 : 0
        );

        gl.uniform1i(
            loc.isMoon,
            isMoon ? 1 : 0
        );

        gl.uniform3fv(
            loc.occluderPosition,
            occluderPosition
        );

        gl.uniform1f(
            loc.occluderRadius,
            occluderRadius
        );

        gl.drawElements(
            gl.TRIANGLES,
            this.indexCount,
            gl.UNSIGNED_SHORT,
            0
        );

        gl.activeTexture(gl.TEXTURE0);
    }

    renderAtmosphere(camera, earthModel) {
        if (!this.showAtmosphere) return;

        const gl = this.gl;
        const loc = this.atmosphereLocations;

        gl.useProgram(this.atmosphereProgram);

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);

        gl.blendFunc(
            gl.SRC_ALPHA,
            gl.ONE
        );

        gl.depthMask(false);

        const model = multiply(
            earthModel,
            scaling(this.atmosphereScale)
        );

        const aspect =
            this.renderer.canvas.width /
            this.renderer.canvas.height;

        gl.uniformMatrix4fv(
            loc.model,
            false,
            model
        );

        gl.uniformMatrix4fv(
            loc.view,
            false,
            camera.getViewMatrix()
        );

        gl.uniformMatrix4fv(
            loc.projection,
            false,
            camera.getProjectionMatrix(aspect)
        );

        gl.uniformMatrix3fv(
            loc.normalMatrix,
            false,
            normalMatrix(model)
        );

        gl.uniform3fv(
            loc.cameraPosition,
            camera.getPosition()
        );

        gl.uniform3fv(
            loc.lightDirection,
            this.lightDirection
        );

        this.bindAttribute(
            this.positionBuffer,
            loc.position,
            3
        );

        this.bindAttribute(
            this.normalBuffer,
            loc.normal,
            3
        );

        gl.bindBuffer(
            gl.ELEMENT_ARRAY_BUFFER,
            this.indexBuffer
        );

        gl.drawElements(
            gl.TRIANGLES,
            this.indexCount,
            gl.UNSIGNED_SHORT,
            0
        );

        gl.disableVertexAttribArray(loc.position);
        gl.disableVertexAttribArray(loc.normal);

        gl.bindBuffer(
            gl.ELEMENT_ARRAY_BUFFER,
            null
        );

        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }

    render(camera) {
        const gl = this.gl;
        const loc = this.locations;

        // Render distant stars without camera translation
        const backgroundCamera = {
            getViewMatrix: () => {
                const view = camera.getViewMatrix();

                view[12] = 0;
                view[13] = 0;
                view[14] = 0;

                return view;
            },

            getProjectionMatrix: (aspect) => {
                return camera.getProjectionMatrix(aspect);
            }
        };

        const previousLines =
            this.renderer.showConstellations;

        this.renderer.showConstellations = false;

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

        this.renderer.render(backgroundCamera);

        this.renderer.showConstellations = previousLines;

        // Preserve the star background
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.depthMask(true);

        this.renderGuides(camera);

        // Restore opaque planet rendering state
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);

        gl.clear(gl.DEPTH_BUFFER_BIT);

        gl.useProgram(this.program);

        this.bindAttribute(
            this.positionBuffer,
            loc.position,
            3
        );

        this.bindAttribute(
            this.normalBuffer,
            loc.normal,
            3
        );

        this.bindAttribute(
            this.tangentBuffer,
            loc.tangent,
            3
        );

        this.bindAttribute(
            this.bitangentBuffer,
            loc.bitangent,
            3
        );

        this.bindAttribute(
            this.texCoordBuffer,
            loc.texCoord,
            2
        );

        gl.bindBuffer(
            gl.ELEMENT_ARRAY_BUFFER,
            this.indexBuffer
        );

        const aspect =
            this.renderer.canvas.width /
            this.renderer.canvas.height;

        gl.uniformMatrix4fv(
            loc.view,
            false,
            camera.getViewMatrix()
        );

        gl.uniformMatrix4fv(
            loc.projection,
            false,
            camera.getProjectionMatrix(aspect)
        );

        gl.uniform3fv(
            loc.cameraPosition,
            camera.getPosition()
        );

        gl.uniform3fv(
            loc.lightDirection,
            this.lightDirection
        );

        gl.uniform1f(loc.ambient, 0.12);
        gl.uniform1f(loc.diffuse, 0.95);
        gl.uniform1f(loc.shininess, 32.0);

        // Earth: Axial Tilt -> Rotation -> Scaling
        const earthTilt = rotationZ(
            23.44 * Math.PI / 180
        );

        const earthRotation = rotationY(
            this.earthAngle
        );

        const earthModel = multiply(
            multiply(earthTilt, earthRotation),
            scaling(this.earthRadius)
        );

        // Moon: Orbital Rotation -> Translation
        const orbitRotation = rotationY(
            this.moonAngle
        );

        const moonTranslation = translation(
            this.orbitRadius,
            0,
            0
        );

        const moonFrame = multiply(
            orbitRotation,
            moonTranslation
        );

        const moonModel = multiply(
            moonFrame,
            scaling(this.moonRadius)
        );

        // World-space object positions
        const earthPosition = [
            earthModel[12],
            earthModel[13],
            earthModel[14]
        ];

        const moonPosition = [
            moonModel[12],
            moonModel[13],
            moonModel[14]
        ];

        // Earth: Moon casts a shadow
        this.drawPlanet(
            earthModel,
            this.earthTexture,
            0.18,
            this.useNormalMap,
            this.showNightLights,
            false,
            moonPosition,
            this.moonRadius
        );

        // Moon: Earth casts a shadow
        this.drawPlanet(
            moonModel,
            this.moonTexture,
            0.03,
            false,
            false,
            true,
            earthPosition,
            this.earthRadius
        );

        gl.disableVertexAttribArray(loc.position);
        gl.disableVertexAttribArray(loc.normal);
        gl.disableVertexAttribArray(loc.tangent);
        gl.disableVertexAttribArray(loc.bitangent);
        gl.disableVertexAttribArray(loc.texCoord);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);

        // Render Earth's atmosphere
        this.renderAtmosphere(camera, earthModel);

        // Restore star rendering state
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(true);
    }
}