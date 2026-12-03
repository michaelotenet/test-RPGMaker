
/*:
 * @target MZ
 * @plugindesc v0.2 - Criador de protagonista com modelo corporal e pele.
 * @author Projeto RPG
 *
 * @param ActorId
 * @text ID do protagonista
 * @type actor
 * @default 1
 *
 * @command InspectGeneratorParts
 * @text Inspecionar peças do Generator
 * @desc Lista os nomes e categorias das peças disponíveis.
 *
 * @command CheckGeneratorAssets
 * @text Verificar recursos do Generator
 * @desc Verifica as imagens disponíveis para o criador.
 *
 * @command DiagnoseGeneratorDimensions
 * @text Diagnosticar dimensões do Generator
 * @desc Verifica dimensões, pares de cores e nomes dos arquivos PNG.
 *
 * @command InspectGeneratorDimensions
 * @text Diagnosticar dimensões das imagens
 * @desc Analisa dimensões e arquivos complementares do Generator.
 *
 * @command InspectHairColorData
 * @text Inspecionar dados de cores do cabelo
 * @desc Analisa pixels, transparência, máscaras e paleta do cabelo.
 *
 * @param GenderVariableId
 * @text Variável do modelo corporal
 * @type variable
 * @default 20
 *
 * @param SkinVariableId
 * @text Variável do tom de pele
 * @type variable
 * @default 21
 *
 * @command OpenCreator
 * @text Abrir criador
 * @desc Abre o criador de protagonista.
 *
 * @help
 * PROTAGONIST CREATOR MZ - V0.2
 *
 * Variável 20:
 * 1 = Masculino
 * 2 = Feminino
 *
 * Variável 21:
 * 1 = Claro
 * 2 = Médio claro
 * 3 = Médio
 * 4 = Bronzeado
 * 5 = Escuro
 * 6 = Muito escuro
 *
 * Abre automaticamente após Novo Jogo.
 *
 * Nesta versão as escolhas são armazenadas.
 * A composição gráfica será implementada na próxima versão.
 */

(() => {
    "use strict";

    const pluginName = "ProtagonistCreator_MZ";
    const params = PluginManager.parameters(pluginName);

    const actorId = Number(params.ActorId || 1);
    const genderVariableId = Number(params.GenderVariableId || 20);
    const skinVariableId = Number(params.SkinVariableId || 21);

    class Window_CreatorHelp extends Window_Base {
        initialize(rect) {
            super.initialize(rect);
            this._step = 0;
            this.refresh();
        }

        setStep(step) {
            this._step = step;
            this.refresh();
        }

        refresh() {
            this.contents.clear();

            const center = this.innerWidth;
            const lh = this.lineHeight();

            this.changeTextColor(ColorManager.systemColor());
            this.drawText(
                "CRIACAO DO PROTAGONISTA",
                0, 0, center, "center"
            );

            this.resetTextColor();

            if (this._step === 0) {
                this.drawText(
                    "Escolha o modelo corporal:",
                    0, lh * 2, center, "center"
                );
            } else {
                this.drawText(
                    "Escolha a tonalidade da pele:",
                    0, lh * 2, center, "center"
                );
            }

            this.drawText(
                "Suas escolhas serao salvas no protagonista.",
                0, lh * 3.5, center, "center"
            );
        }
    }

    class Window_CreatorChoices extends Window_Command {
        makeCommandList() {
            this.addCommand("Masculino", "male");
            this.addCommand("Feminino", "female");
            this.addCommand("Voltar", "cancel");
        }
    }

    class Window_CreatorSkin extends Window_Command {
        makeCommandList() {
            this.addCommand("Claro", "skin1");
            this.addCommand("Medio claro", "skin2");
            this.addCommand("Medio", "skin3");
            this.addCommand("Bronzeado", "skin4");
            this.addCommand("Escuro", "skin5");
            this.addCommand("Muito escuro", "skin6");
            this.addCommand("Voltar", "back");
        }
    }

    class Scene_ProtagonistCreator extends Scene_MenuBase {

        create() {
            super.create();
            this._selectedModel = 0;
            this.createHelpWindow();
            this.createModelWindow();
        }

        helpWindowRect() {
            const width = Math.min(Graphics.boxWidth - 40, 600);
            const height = this.calcWindowHeight(5, false);
            const x = (Graphics.boxWidth - width) / 2;
            const y = 90;

            return new Rectangle(x, y, width, height);
        }

        choiceWindowRect(rows) {
            const width = Math.min(Graphics.boxWidth - 40, 420);
            const height = this.calcWindowHeight(rows, true);
            const x = (Graphics.boxWidth - width) / 2;
            const y = this.helpWindowRect().y +
                this.helpWindowRect().height + 12;

            return new Rectangle(x, y, width, height);
        }

        createHelpWindow() {
            this._helpWindow =
                new Window_CreatorHelp(this.helpWindowRect());

            this.addWindow(this._helpWindow);
        }

        createModelWindow() {
            this._modelWindow = new Window_CreatorChoices(
                this.choiceWindowRect(3)
            );

            this._modelWindow.setHandler(
                "male", this.selectMale.bind(this)
            );

            this._modelWindow.setHandler(
                "female", this.selectFemale.bind(this)
            );

            this._modelWindow.setHandler(
                "cancel", this.popScene.bind(this)
            );

            this.addWindow(this._modelWindow);
        }

        selectMale() {
            this._selectedModel = 1;
            this.showSkinWindow();
        }

        selectFemale() {
            this._selectedModel = 2;
            this.showSkinWindow();
        }

        showSkinWindow() {
            this._modelWindow.hide();
            this._modelWindow.deactivate();

            this._helpWindow.setStep(1);

            this._skinWindow = new Window_CreatorSkin(
                this.choiceWindowRect(7)
            );

            for (let i = 1; i <= 6; i++) {
                this._skinWindow.setHandler(
                    "skin" + i,
                    this.selectSkin.bind(this, i)
                );
            }

            this._skinWindow.setHandler(
                "back", this.returnToModel.bind(this)
            );

            this.addWindow(this._skinWindow);
        }

        returnToModel() {
            this._skinWindow.hide();
            this._skinWindow.deactivate();

            this._modelWindow.show();
            this._modelWindow.activate();

            this._helpWindow.setStep(0);
        }

        selectSkin(value) {
            $gameVariables.setValue(
                genderVariableId,
                this._selectedModel
            );

            $gameVariables.setValue(
                skinVariableId,
                value
            );

            const actor = $gameActors.actor(actorId);

            if (actor) {
                actor.setName(actor.name());
            }

            $gameMessage.add(
                "Aparencia inicial registrada!"
            );

            $gameMessage.add(
                "O proximo passo sera personalizar cabelo e rosto."
            );

            this.popScene();
        }
    }

    PluginManager.registerCommand(
        pluginName,
        "OpenCreator",
        () => SceneManager.push(Scene_ProtagonistCreator)
    );

    // Abrir automaticamente após Novo Jogo.
    const _DataManager_setupNewGame =
        DataManager.setupNewGame;

    DataManager.setupNewGame = function() {
        _DataManager_setupNewGame.call(this);
        this._openProtagonistCreator = true;
    };

    const _Scene_Map_start = Scene_Map.prototype.start;

    Scene_Map.prototype.start = function() {
        _Scene_Map_start.call(this);

        if (DataManager._openProtagonistCreator) {
            DataManager._openProtagonistCreator = false;
            SceneManager.push(Scene_ProtagonistCreator);
        }
    };

    
PluginManager.registerCommand(
    pluginName,
    "CheckGeneratorAssets",
    () => {
        const fs = require("fs");
        const path = require("path");

        const mainDir = path.dirname(
            process.mainModule.filename
        );

        const candidates = [
            path.join(process.cwd(), "img", "generator"),
            path.join(process.cwd(), "www", "img", "generator"),
            path.join(mainDir, "img", "generator"),
            path.resolve(mainDir, "..", "img", "generator"),
            path.resolve(mainDir, "..", "..", "www", "img", "generator")
        ];

        const root = candidates.find(candidate =>
            fs.existsSync(path.join(candidate, "Face")) &&
            fs.existsSync(path.join(candidate, "TV"))
        );

        console.log("==================================");
        console.log("PROTAGONIST CREATOR - DIAGNOSTICO");
        console.log("==================================");
        console.log("Diretorio principal:", process.cwd());
        console.log("Arquivo principal:", process.mainModule.filename);
        console.log("Diretorios examinados:", candidates);

        if (!root) {
            console.error(
                "ERRO: Pasta generator nao localizada."
            );

            $gameMessage.add(
                "Nao foi possivel localizar o Generator."
            );
            return;
        }

        console.log("GENERATOR ENCONTRADO:", root);

        const folders = [
            "Face/Male",
            "Face/Female",
            "Face/Kid",
            "TV/Male",
            "TV/Female",
            "TV/Kid",
            "SV/Male",
            "SV/Female",
            "SV/Kid",
            "TVD/Male",
            "TVD/Female",
            "TVD/Kid",
            "Variation/Male",
            "Variation/Female",
            "Variation/Kid"
        ];

        for (const folder of folders) {
            const fullPath = path.join(root, folder);

            let count = 0;

            if (fs.existsSync(fullPath)) {
                count = fs.readdirSync(fullPath)
                    .filter(file =>
                        file.toLowerCase().endsWith(".png")
                    ).length;
            }

            console.log(folder + ": " + count + " imagens");
        }

        const gradients = [
            "grad_common.png",
            "grad_eyes.png",
            "grad_hair.png",
            "grad_skin.png"
        ];

        for (const file of gradients) {
            const exists = fs.existsSync(
                path.join(root, file)
            );

            console.log(
                file + ": " + (exists ? "OK" : "AUSENTE")
            );
        }

        console.log("DIAGNOSTICO FINALIZADO.");
        $gameMessage.add(
            "Diagnostico concluido. Consulte o console F8."
        );
    }
);


PluginManager.registerCommand(
    pluginName,
    
"InspectGeneratorParts",
() => {
    const fs = require("fs");
    const path = require("path");

    const root = path.join(
        process.cwd(),
        "img",
        "generator"
    );

    const folders = [
        "Face/Male",
        "Face/Female",
        "TV/Male",
        "TV/Female",
        "SV/Male",
        "SV/Female",
        "TVD/Male",
        "TVD/Female"
    ];

    console.log("=== INSPECAO COMPLETA DO GENERATOR ===");

    for (const folder of folders) {
        const dir = path.join(root, folder);

        if (!fs.existsSync(dir)) {
            console.warn("Pasta ausente:", folder);
            continue;
        }

        const files = fs.readdirSync(dir)
            .filter(name => name.toLowerCase().endsWith(".png"))
            .sort();

        const categories = {};

        for (const file of files) {
            const parts = file.split("_");
            const category = parts[1] || "Outros";

            categories[category] =
                (categories[category] || 0) + 1;
        }

        console.group(folder);
        console.log("Total:", files.length);

        console.log(
            "CATEGORIAS:\n" +
            JSON.stringify(categories, null, 2)
        );

        console.log(
            "ARQUIVOS:\n" +
            files.join("\n")
        );

        console.groupEnd();
    }

    console.log("=== FIM DA INSPECAO ===");

    $gameMessage.add(
        "Inspecao concluida. Consulte o console F8."
    );
}
);


PluginManager.registerCommand(
    pluginName,
    "InspectGeneratorDimensions",
    () => {
        const fs = require("fs");
        const path = require("path");

        const mainDir = path.dirname(
            process.mainModule.filename
        );

        const candidates = [
            path.join(process.cwd(), "img", "generator"),
            path.join(process.cwd(), "www", "img", "generator"),
            path.join(mainDir, "img", "generator"),
            path.resolve(mainDir, "..", "img", "generator"),
            path.resolve(mainDir, "..", "..", "www", "img", "generator")
        ];

        const root = candidates.find(dir =>
            fs.existsSync(path.join(dir, "Face")) &&
            fs.existsSync(path.join(dir, "TV"))
        );

        console.log("====================================");
        console.log("DIAGNOSTICO DE DIMENSOES GENERATOR");
        console.log("====================================");

        if (!root) {
            console.error("Pasta Generator nao encontrada.");
            $gameMessage.add(
                "Generator nao encontrado. Consulte F8."
            );
            return;
        }

        console.log("Diretorio:", root);

        const folders = [
            "Face/Male",
            "Face/Female",
            "TV/Male",
            "TV/Female",
            "SV/Male",
            "SV/Female",
            "TVD/Male",
            "TVD/Female"
        ];

        function getPngDimensions(filePath) {
            const buffer = fs.readFileSync(filePath);

            if (
                buffer.length < 24 ||
                buffer.toString("hex", 0, 8) !==
                "89504e470d0a1a0a" ||
                buffer.toString("ascii", 12, 16) !== "IHDR"
            ) {
                return null;
            }

            return {
                width: buffer.readUInt32BE(16),
                height: buffer.readUInt32BE(20)
            };
        }

        let globalTotal = 0;
        let globalInvalid = 0;

        for (const folder of folders) {
            const dir = path.join(root, folder);

            if (!fs.existsSync(dir)) {
                console.warn("PASTA AUSENTE:", folder);
                continue;
            }

            const files = fs.readdirSync(dir)
                .filter(file =>
                    file.toLowerCase().endsWith(".png")
                )
                .sort();

            const dimensions = {};
            const records = [];
            const fileSet = new Set(files);

            let invalid = 0;
            let paired = 0;
            let missingBase = [];
            let missingComplement = [];

            for (const file of files) {
                const fullPath = path.join(dir, file);

                let size;

                try {
                    size = getPngDimensions(fullPath);
                } catch (error) {
                    size = null;
                }

                if (!size) {
                    invalid++;
                    records.push({
                        file,
                        error: "PNG invalido"
                    });
                    continue;
                }

                const key =
                    size.width + "x" + size.height;

                dimensions[key] =
                    (dimensions[key] || 0) + 1;

                records.push({
                    file,
                    width: size.width,
                    height: size.height
                });

                if (/_c\.png$/i.test(file)) {
                    const base = file.replace(/_c\.png$/i, ".png");

                    if (fileSet.has(base)) {
                        paired++;
                    } else {
                        missingBase.push(file);
                    }
                } else if (!/_c\d/i.test(file)) {
                    const complement =
                        file.replace(/\.png$/i, "_c.png");

                    if (!fileSet.has(complement)) {
                        missingComplement.push(file);
                    }
                }
            }

            globalTotal += files.length;
            globalInvalid += invalid;

            console.group("PASTA: " + folder);

            console.log("Total de imagens:", files.length);
            console.log("Dimensoes encontradas:", dimensions);
            console.log("Pares base/complemento:", paired);
            console.log("PNG invalidos:", invalid);

            console.log(
                "Complementos sem arquivo base:",
                missingBase
            );

            console.log(
                "Arquivos sem complemento _c:",
                missingComplement
            );

            console.log("DETALHAMENTO:", records);

            console.groupEnd();
        }

        console.log("====================================");
        console.log("TOTAL DE PNG:", globalTotal);
        console.log("TOTAL INVALIDOS:", globalInvalid);
        console.log("DIAGNOSTICO FINALIZADO");
        console.log("====================================");

        $gameMessage.add(
            "Diagnostico dimensional concluido. Consulte F8."
        );
    }
);

PluginManager.registerCommand(
    pluginName,
    "DiagnoseGeneratorDimensions",
    () => {
        const fs = require("fs");
        const path = require("path");

        const mainDir = path.dirname(
            process.mainModule.filename
        );

        const candidates = [
            path.join(process.cwd(), "img", "generator"),
            path.join(process.cwd(), "www", "img", "generator"),
            path.join(mainDir, "img", "generator"),
            path.resolve(mainDir, "..", "img", "generator"),
            path.resolve(mainDir, "..", "..", "www", "img", "generator")
        ];

        const root = candidates.find(candidate =>
            fs.existsSync(path.join(candidate, "Face")) &&
            fs.existsSync(path.join(candidate, "TV"))
        );

        console.log("========================================");
        console.log("DIAGNOSTICO DE DIMENSOES DO GENERATOR");
        console.log("========================================");

        if (!root) {
            console.error("ERRO: Pasta Generator nao encontrada.");
            $gameMessage.add(
                "Generator nao encontrado. Consulte F8."
            );
            return;
        }

        console.log("Pasta encontrada:", root);

        const folders = [
            "Face/Male",
            "Face/Female",
            "TV/Male",
            "TV/Female",
            "SV/Male",
            "SV/Female",
            "TVD/Male",
            "TVD/Female"
        ];

        function readPngDimensions(filePath) {
            const data = fs.readFileSync(filePath);

            if (
                data.length < 24 ||
                data.toString("hex", 0, 8) !==
                    "89504e470d0a1a0a"
            ) {
                throw new Error("Cabecalho PNG invalido");
            }

            return {
                width: data.readUInt32BE(16),
                height: data.readUInt32BE(20)
            };
        }

        for (const folder of folders) {
            const dir = path.join(root, folder);

            console.group("PASTA: " + folder);

            if (!fs.existsSync(dir)) {
                console.warn("Pasta ausente.");
                console.groupEnd();
                continue;
            }

            const files = fs.readdirSync(dir)
                .filter(name =>
                    name.toLowerCase().endsWith(".png")
                )
                .sort();

            const dimensions = {};
            const fileDimensions = {};
            const unreadable = [];
            const unexpectedNames = [];

            let validCount = 0;

            const prefix = folder.split("/")[0] + "_";

            for (const file of files) {
                const fullPath = path.join(dir, file);

                try {
                    const size = readPngDimensions(fullPath);

                    const key = size.width + "x" + size.height;

                    dimensions[key] =
                        (dimensions[key] || 0) + 1;

                    fileDimensions[file] = size;
                    validCount++;

                } catch (error) {
                    unreadable.push(file);
                }

                if (
                    folder.startsWith("TV/") ||
                    folder.startsWith("SV/") ||
                    folder.startsWith("TVD/")
                ) {
                    if (!file.startsWith(prefix)) {
                        unexpectedNames.push(file);
                    }
                }
            }

            console.log("Total de arquivos:", files.length);
            console.log("PNG validos:", validCount);

            console.log(
    "DISTRIBUICAO DE DIMENSOES:\n" +
    JSON.stringify(dimensions, null, 2)
);

            if (unreadable.length > 0) {
                console.warn(
                    "PNG ilegiveis:",
                    unreadable
                );
            }

            if (unexpectedNames.length > 0) {
                console.warn(
    "Nomes fora do prefixo esperado:\n" +
    JSON.stringify(unexpectedNames, null, 2)
);
            }

            // Verificacao das camadas de cor.
            if (
                folder.startsWith("TV/") ||
                folder.startsWith("SV/") ||
                folder.startsWith("TVD/")
            ) {
                let paired = 0;
                let missingOverlay = 0;
                let orphanOverlay = 0;
                const mismatched = [];
                const missingList = [];
                const orphanList = [];

                for (const file of files) {
                    if (file.endsWith("_c.png")) {
                        const baseName = file.replace(
                            /_c\.png$/i,
                            ".png"
                        );

                        if (!files.includes(baseName)) {
                            orphanOverlay++;
                            orphanList.push(file);
                            continue;
                        }

                        const baseSize =
                            fileDimensions[baseName];

                        const overlaySize =
                            fileDimensions[file];

                        if (baseSize && overlaySize) {
                            paired++;

                            if (
                                baseSize.width !== overlaySize.width ||
                                baseSize.height !== overlaySize.height
                            ) {
                                mismatched.push({
                                    base: baseName,
                                    camada: file,
                                    dimensaoBase:
                                        baseSize.width + "x" +
                                        baseSize.height,
                                    dimensaoCamada:
                                        overlaySize.width + "x" +
                                        overlaySize.height
                                });
                            }
                        }
                    } else {
                        const overlayName = file.replace(
                            /\.png$/i,
                            "_c.png"
                        );

                        if (!files.includes(overlayName)) {
                            missingOverlay++;
                            missingList.push(file);
                        }
                    }
                }

                console.log("PARES BASE/CAMADA:", paired);
                console.log(
                    "Bases sem camada _c:",
                    missingOverlay
                );
                console.log(
                    "Camadas _c sem imagem-base:",
                    orphanOverlay
                );

                if (mismatched.length > 0) {
                    console.error(
                        "PARES COM DIMENSOES DIFERENTES:",
                        mismatched
                    );
                }

                if (missingList.length > 0) {
                    console.warn(
                        "Bases sem camada (lista):",
                        missingList
                    );
                }

                if (orphanList.length > 0) {
                    console.warn(
                        "Camadas sem base (lista):",
                        orphanList
                    );
                }
            }

            console.groupEnd();
        }

        console.log("========================================");
        console.log("DIAGNOSTICO FINALIZADO");
        console.log("========================================");

        $gameMessage.add(
            "Diagnostico concluido. Consulte o console F8."
        );
    }
);


PluginManager.registerCommand(
    pluginName,
    "InspectHairColorData",
    () => {
        const fs = require("fs");
        const path = require("path");

        const mainDir = path.dirname(
            process.mainModule.filename
        );

        const candidates = [
            path.join(process.cwd(), "img", "generator"),
            path.join(process.cwd(), "www", "img", "generator"),
            path.join(mainDir, "img", "generator"),
            path.resolve(mainDir, "..", "img", "generator"),
            path.resolve(mainDir, "..", "..", "www", "img", "generator")
        ];

        const root = candidates.find(dir =>
            fs.existsSync(path.join(dir, "Face")) &&
            fs.existsSync(path.join(dir, "TV"))
        );

        console.log("======================================");
        console.log("INSPECAO DE CORES DO CABELO");
        console.log("======================================");

        if (!root) {
            console.error("Generator nao encontrado.");
            $gameMessage.add("Generator nao encontrado.");
            return;
        }

        const samples = [
            {
                name: "Face",
                file: "Face/Male/FG_FrontHair_p01_c1_m003.png"
            },
            {
                name: "TV Base",
                file: "TV/Male/TV_FrontHair1_p01.png"
            },
            {
                name: "TV Mascara",
                file: "TV/Male/TV_FrontHair1_p01_c.png"
            },
            {
                name: "SV Base",
                file: "SV/Male/SV_FrontHair_p01.png"
            },
            {
                name: "SV Mascara",
                file: "SV/Male/SV_FrontHair_p01_c.png"
            },
            {
                name: "Paleta",
                file: "grad_hair.png"
            }
        ];

        const results = {};
        let pending = samples.length;

        function finish() {
            pending--;

            if (pending !== 0) {
                return;
            }

            console.log("======================================");
            console.log("RESUMO COMPLETO:");
            console.log(
                JSON.stringify(results, null, 2)
            );

            const pairs = [
                [
                    "TV/Male/TV_FrontHair1_p01.png",
                    "TV/Male/TV_FrontHair1_p01_c.png"
                ],
                [
                    "SV/Male/SV_FrontHair_p01.png",
                    "SV/Male/SV_FrontHair_p01_c.png"
                ]
            ];

            for (const pair of pairs) {
                const base = results[pair[0]];
                const mask = results[pair[1]];

                if (base && mask && base.width && mask.width) {
                    console.log(
                        "COMPARACAO:",
                        pair[0],
                        "x",
                        pair[1],
                        "DIMENSOES IGUAIS:",
                        base.width === mask.width &&
                        base.height === mask.height
                    );
                }
            }

            console.log("INSPECAO FINALIZADA.");

            $gameMessage.add(
                "Inspecao de cores concluida. Consulte F8."
            );
        }

        function hexColor(r, g, b) {
            return "#" + [r, g, b]
                .map(value =>
                    value.toString(16).padStart(2, "0")
                )
                .join("");
        }

        for (const sample of samples) {
            const fullPath = path.join(root, sample.file);

            if (!fs.existsSync(fullPath)) {
                results[sample.file] = {
                    error: "Arquivo nao encontrado"
                };

                finish();
                continue;
            }

            try {
                const buffer = fs.readFileSync(fullPath);
                const img = new Image();

                img.onload = function() {
                    try {
                        const canvas =
                            document.createElement("canvas");

                        canvas.width = img.naturalWidth;
                        canvas.height = img.naturalHeight;

                        const ctx = canvas.getContext("2d", {
                            willReadFrequently: true
                        });

                        ctx.drawImage(img, 0, 0);

                        const pixels = ctx.getImageData(
                            0,
                            0,
                            canvas.width,
                            canvas.height
                        ).data;

                        const colors = new Map();

                        const alpha = {
                            transparent: 0,
                            partial: 0,
                            opaque: 0
                        };

                        for (let i = 0; i < pixels.length; i += 4) {
                            const r = pixels[i];
                            const g = pixels[i + 1];
                            const b = pixels[i + 2];
                            const a = pixels[i + 3];

                            if (a === 0) {
                                alpha.transparent++;
                                continue;
                            }

                            if (a === 255) {
                                alpha.opaque++;
                            } else {
                                alpha.partial++;
                            }

                            const key =
                                r + "," + g + "," + b + "," + a;

                            colors.set(
                                key,
                                (colors.get(key) || 0) + 1
                            );
                        }

                        const topColors = Array.from(
                            colors.entries()
                        )
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 12)
                        .map(entry => ({
                            rgba: entry[0],
                            quantidade: entry[1]
                        }));

                        const result = {
                            name: sample.name,
                            width: canvas.width,
                            height: canvas.height,
                            alpha: alpha,
                            uniqueColors: colors.size,
                            topColors: topColors
                        };

                        if (sample.name === "Paleta") {
                            const rows = [];

                            const positions = [
                                0, 64, 128, 192, 255
                            ];

                            for (
                                let y = 2;
                                y < canvas.height;
                                y += 4
                            ) {
                                const samplesAtRow = [];

                                for (const x of positions) {
                                    if (x >= canvas.width) {
                                        continue;
                                    }

                                    const index =
                                        (y * canvas.width + x) * 4;

                                    samplesAtRow.push(
                                        hexColor(
                                            pixels[index],
                                            pixels[index + 1],
                                            pixels[index + 2]
                                        )
                                    );
                                }

                                rows.push({
                                    faixa: rows.length + 1,
                                    y: y,
                                    cores: samplesAtRow
                                });
                            }

                            result.paletteBands = rows;
                        }

                        results[sample.file] = result;

                        console.group(
                            "ARQUIVO: " + sample.file
                        );

                        console.log(
                            "DIMENSOES:",
                            canvas.width + "x" + canvas.height
                        );

                        console.log(
                            "TRANSPARENCIA:",
                            JSON.stringify(alpha)
                        );

                        console.log(
                            "CORES UNICAS:",
                            colors.size
                        );

                        console.log(
                            "CORES MAIS FREQUENTES:",
                            JSON.stringify(topColors, null, 2)
                        );

                        if (result.paletteBands) {
                            console.log(
                                "FAIXAS DA PALETA:",
                                JSON.stringify(
                                    result.paletteBands,
                                    null,
                                    2
                                )
                            );
                        }

                        console.groupEnd();

                    } catch (error) {
                        results[sample.file] = {
                            error: error.message
                        };
                    }

                    finish();
                };

                img.onerror = function() {
                    results[sample.file] = {
                        error: "Falha ao carregar imagem"
                    };

                    finish();
                };

                img.src =
                    "data:image/png;base64," +
                    buffer.toString("base64");

            } catch (error) {
                results[sample.file] = {
                    error: error.message
                };

                finish();
            }
        }
    }
);

})();
