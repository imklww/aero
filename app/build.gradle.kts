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
    // Default debug builds to the deployed Render API so a sideloaded APK
    // never silently depends on a developer laptop or emulator loopback.
    .orElse("https://aero-7z1j.onrender.com")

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

val verifyPrimaryLearningContent by tasks.registering {
    group = "verification"
    description = "Checks primary mission routing, bilingual copy, and notebook/read-aloud contracts."

    val primaryLearning = layout.projectDirectory.file("src/main/assets/assets/js/primary-learning.js")
    val scienceMissions = layout.projectDirectory.file("src/main/assets/demos/science-missions/index.html")
    val zhHantLocale = layout.projectDirectory.file("src/main/assets/data/locales/zh-Hant.json")

    inputs.files(primaryLearning, scienceMissions, zhHantLocale)

    doLast {
        val primaryText = primaryLearning.asFile.readText()
        val scienceText = scienceMissions.asFile.readText()
        val localeText = zhHantLocale.asFile.readText()
        val scienceObject = scienceText
            .substringAfter("const MISSIONS = {")
            .substringBefore("\n    };\n")

        val routedMissions = Regex("action: 'science:([^']+)'")
            .findAll(primaryText)
            .map { it.groupValues[1] }
            .toSet()
        val implementedMissions = Regex("(?m)^      ([a-z][a-z0-9-]*): \\{")
            .findAll(scienceObject)
            .map { it.groupValues[1] }
            .toSet()

        check(routedMissions == implementedMissions) {
            "Primary mission routes do not match implemented science missions. " +
                "Routes=$routedMissions implementations=$implementedMissions"
        }
        check("notebookEntries" in primaryText && "data-science-note" in scienceText) {
            "Science Notebook storage and evidence capture must remain connected."
        }
        check("read_aloud" in localeText && "stop_reading" in localeText) {
            "Traditional Chinese read-aloud controls are incomplete."
        }
        val primaryMissionsObject = primaryText
            .substringAfter("const PRIMARY_MISSIONS = [")
            .substringBefore("\n];\n\nconst ACTIVITY_OPTIONS")
        val curriculumStrands = Regex("curriculum: \\{ strand: '([^']+)'")
            .findAll(primaryMissionsObject)
            .map { it.groupValues[1] }
            .toList()
        check(curriculumStrands.size == 9 && curriculumStrands.toSet() == setOf("life", "matter", "earth", "stes")) {
            "Every primary story mission must map to one of the four Hong Kong Primary Science strands."
        }
        check(
            "administratorSession" in primaryText &&
                "teacherAccessAllowed" in primaryText &&
                "exportLocalBackup" in primaryText &&
                "restoreLocalBackup" in primaryText
        ) {
            "Admin-only teacher access and classroom backup contracts are incomplete."
        }
        check("metadata: { missionId: mission.id }" in scienceText) {
            "Science activity sync must exclude pupil-written evidence."
        }

        logger.lifecycle("Verified ${implementedMissions.size} bilingual science missions, 9 curriculum links, and local classroom contracts")
    }
}

tasks.matching { it.name == "assembleDebug" }.configureEach {
    dependsOn(verifyDebugRuntimeAssets, verifyPrimaryLearningContent)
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
