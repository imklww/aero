import java.util.zip.ZipFile

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

val releaseApiBaseUrl = providers
    .gradleProperty("AERO_API_BASE_URL")
    .orElse(providers.environmentVariable("AERO_API_BASE_URL"))

val debugApiBaseUrl = providers
    .gradleProperty("AERO_DEBUG_API_BASE_URL")
    .orElse(providers.environmentVariable("AERO_DEBUG_API_BASE_URL"))
    .orElse(releaseApiBaseUrl)
    .orElse("http://10.0.2.2:8787")

android {
    namespace = "com.example.aero"

    compileSdk {
        version = release(36) {
            minorApiLevel = 1
        }
    }

    defaultConfig {
        applicationId = "com.example.aero"
        minSdk = 26
        targetSdk = 36
        versionCode = 2
        versionName = "1.1"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        debug {
            resValue(
                "string",
                "auth_api_base_url",
                debugApiBaseUrl.get()
            )
        }

        release {
            resValue(
                "string",
                "auth_api_base_url",
                releaseApiBaseUrl.orElse("https://api.aero.invalid").get()
            )

            optimization {
                enable = false
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    buildFeatures {
        compose = true
        resValues = true
    }

    androidResources {
        noCompress += "glb"
        ignoreAssetsPatterns += listOf(
            "*.blend",
            "*.glb",
            // earth.mp4 is the canonical background video.
            "earth-orbit-loop.mp4",
        )
    }
}

val verifyReleaseApiBaseUrl by tasks.registering {
    group = "verification"
    description = "Requires a real HTTPS Aero API URL for release builds."

    val configuredUrl = releaseApiBaseUrl.orElse("")
    inputs.property("apiBaseUrl", configuredUrl)

    doLast {
        val apiBaseUrl = configuredUrl.get().trim().trimEnd('/')
        check(apiBaseUrl.isNotBlank()) {
            "Set AERO_API_BASE_URL or -PAERO_API_BASE_URL for release builds."
        }
        check(apiBaseUrl.startsWith("https://")) {
            "Release AERO_API_BASE_URL must use HTTPS: $apiBaseUrl"
        }
        check(!apiBaseUrl.endsWith(".invalid") && !apiBaseUrl.contains(".example")) {
            "Release AERO_API_BASE_URL must be a deployed API origin: $apiBaseUrl"
        }
    }
}

tasks.matching { it.name == "preReleaseBuild" }.configureEach {
    dependsOn(verifyReleaseApiBaseUrl)
}

val verifyDebugRuntimeAssets by tasks.registering {
    group = "verification"
    description = "Verifies that every ./ asset referenced by runtime JSON is packaged."

    val sourceAssets = layout.projectDirectory.dir("src/main/assets")
    val runtimeData = fileTree(sourceAssets.dir("data")) {
        include("**/*.json")
    }
    val debugApk = layout.buildDirectory.file("outputs/apk/debug/app-debug.apk")

    inputs.files(runtimeData)
    inputs.file(debugApk)
    dependsOn("packageDebug")

    doLast {
        val referencePattern = Regex("\"(\\./[^\"?#]+)\"")
        val references = runtimeData.files
            .flatMap { file ->
                referencePattern.findAll(file.readText())
                    .map { match -> match.groupValues[1].removePrefix("./") }
                    .toList()
            }
            .distinct()
            .sorted()

        val missingSource = references.filterNot { sourceAssets.file(it).asFile.isFile }
        check(missingSource.isEmpty()) {
            "Runtime JSON references missing source assets: ${missingSource.joinToString()}"
        }

        ZipFile(debugApk.get().asFile).use { apk ->
            val missingPackaged = references.filter { apk.getEntry("assets/$it") == null }
            check(missingPackaged.isEmpty()) {
                "Runtime JSON references assets missing from the debug APK: " +
                    missingPackaged.joinToString()
            }
        }

        logger.lifecycle("Verified ${references.size} runtime asset references in the debug APK")
    }
}

tasks.matching { it.name == "assembleDebug" }.configureEach {
    dependsOn(verifyDebugRuntimeAssets)
}

dependencies {
    implementation(libs.androidx.core.ktx)

    implementation("androidx.activity:activity-compose:1.13.0")
    implementation(platform("androidx.compose:compose-bom:2026.04.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    debugImplementation("androidx.compose.ui:ui-tooling")

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
}
