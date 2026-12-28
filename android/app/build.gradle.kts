plugins {
    // AGP 9.5 exige Gradle 9.6 ou mais novo e JDK 17 ou mais novo
    id("com.android.application") version "9.5.3"
}

fun env(nome: String): String? = providers.environmentVariable(nome).orNull?.takeIf { it.isNotBlank() }

val arquivoChave = env("MELAN_KEYSTORE_ARQUIVO")
val senhaChave = env("MELAN_KEYSTORE_SENHA")

android {
    namespace = "br.com.melan.games"
    compileSdk = 36

    defaultConfig {
        applicationId = "br.com.melan.games"
        minSdk = 24
        targetSdk = 35
        versionCode = env("VERSAO_CODIGO")?.toInt() ?: 1
        versionName = env("VERSAO_NOME") ?: "dev"
    }

    signingConfigs {
        if (arquivoChave != null && senhaChave != null) {
            create("melan") {
                storeFile = file(arquivoChave)
                storePassword = senhaChave
                keyAlias = "melan"
                keyPassword = senhaChave
            }
        }
    }

    buildTypes {
        release {
            // sem a chave, o APK sai sem assinatura (só para conferir se compila)
            signingConfig = signingConfigs.findByName("melan")
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // O lint de release barra targetSdk abaixo do exigido pela Play Store; o APK é instalado por fora dela.
    lint { checkReleaseBuilds = false }
}

dependencies {
    implementation("androidx.webkit:webkit:1.18.0")
    implementation("androidx.core:core:1.16.0")
}
