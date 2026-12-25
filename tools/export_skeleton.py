#!/usr/bin/env python3
"""Prepare Z-Anatomy template and export only its real skeletal meshes.

Run --prepare with system Python, then run this file through Blender:
  python3 tools/export_skeleton.py --prepare
  blender --app-template Z-Anatomy --background --python tools/export_skeleton.py
"""
from __future__ import annotations

import json
import os
import shutil
import sys
import urllib.request
import zipfile
from pathlib import Path

UPSTREAM_ZIP = "https://raw.githubusercontent.com/Z-Anatomy/Models-of-human-anatomy/master/Z-Anatomy.zip"
WORK = Path(os.environ.get("RUNNER_TEMP", "/tmp")) / "z-anatomy-build"
TEMPLATE_NAME = "Z-Anatomy"
SKELETON_TERMS = (
    "skeleton", "skeletal", "osteolog", "bone", "bones", "ossature",
    "squelette", "sistema osseo", "sistema scheletrico", "système osseux",
    "sistema oseo", "esqueleto", "skelet",
)
EXCLUDE_TERMS = (
    "muscle", "muscular", "ligament", "tendon", "cartilage", "sinus of", "cells of", "skin",
    "tooth", "teeth", "canine", "molar", "premolar", "incisor",
    "arter", "vein", "nerve", "organ", "label", "annotation", "text",
    "musculo", "ligament", "tendón", "cartílago",
)


def log(message: str) -> None:
    print(message, flush=True)


def prepare_template() -> None:
    WORK.mkdir(parents=True, exist_ok=True)
    archive = WORK / "Z-Anatomy.zip"
    if not archive.exists() or archive.stat().st_size < 1_000_000:
        log(f"Downloading upstream template: {UPSTREAM_ZIP}")
        request = urllib.request.Request(
            UPSTREAM_ZIP, headers={"User-Agent": "Protiva-LABS-build/1.0"}
        )
        with urllib.request.urlopen(request, timeout=180) as response, archive.open("wb") as out:
            shutil.copyfileobj(response, out)
    log(f"Downloaded archive: {archive.stat().st_size} bytes")
    with zipfile.ZipFile(archive) as zf:
        names = zf.namelist()
        log("Z-Anatomy archive entries (first 250):")
        for name in names[:250]:
            log("  " + name)
        extract_root = WORK / "template-extracted"
        if extract_root.exists():
            shutil.rmtree(extract_root)
        extract_root.mkdir(parents=True)
        zf.extractall(extract_root)

    # Blender application templates are installed under scripts/startup/
    # bl_app_templates_user/<template>. Preserve the archive's internal layout.
    scripts_root = Path(os.environ.get(
        "BLENDER_USER_SCRIPTS",
        str(Path.home() / ".config" / "blender" / "4.5" / "scripts")
    ))
    destination = scripts_root / "startup" / "bl_app_templates_user" / TEMPLATE_NAME
    if destination.exists():
        shutil.rmtree(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)

    extracted = WORK / "template-extracted"
    startup_files = [p for p in extracted.rglob("*") if p.is_file() and p.name.casefold() == "startup.blend"]
    if not startup_files:
        candidates = sorted(str(p.relative_to(extracted)) for p in extracted.rglob("*") if p.is_file())
        raise RuntimeError(
            "Z-Anatomy archive contains no startup.blend; refusing to fabricate a model. "
            "Extracted files: " + json.dumps(candidates[:300], ensure_ascii=False)
        )
    # Copy the nearest directory that contains startup.blend. If that directory
    # is itself the archive root, copy its contents into the named template dir.
    startup = startup_files[0]
    source_dir = startup.parent
    shutil.copytree(source_dir, destination)
    # Upstream uses Startup.blend; Blender on Linux expects startup.blend.
    actual_startup = next(
        (p for p in destination.rglob('*') if p.is_file() and p.name.casefold() == 'startup.blend'),
        None,
    )
    if actual_startup is None:
        raise RuntimeError('Installed template is missing its Startup.blend file.')
    canonical_startup = destination / 'startup.blend'
    if actual_startup != canonical_startup:
        actual_startup.replace(canonical_startup)
    log(f"Installed Blender app template at {destination}")
    log(f"Template startup file: {canonical_startup}")


def collection_path_for(obj, collection_names):
    paths = []
    for collection in obj.users_collection:
        paths.append(collection.name)
    return paths


def print_scene_inventory(bpy) -> None:
    # Preserve the complete, unabridged inventory as a workflow artifact.
    # Printing thousands of anatomical objects directly would exceed GitHub's
    # per-job log display limit, so only the summary goes to the live log.
    WORK.mkdir(parents=True, exist_ok=True)
    inventory_path = WORK / "source-inventory.txt"
    collection_count = 0
    object_count = 0
    with inventory_path.open("w", encoding="utf-8") as inventory:
        inventory.write("Z-ANATOMY COLLECTION AND OBJECT INVENTORY\n")
        inventory.write("===========================================\n")
        def walk(collection, depth=0):
            nonlocal collection_count, object_count
            collection_count += 1
            inventory.write("  " * depth + f"[COLLECTION] {collection.name}\n")
            for obj in sorted(collection.objects, key=lambda item: item.name.casefold()):
                object_count += 1
                inventory.write("  " * (depth + 1) + f"[{obj.type}] {obj.name}\n")
            for child in sorted(collection.children, key=lambda item: item.name.casefold()):
                walk(child, depth + 1)
        walk(bpy.context.scene.collection)
        inventory.write("\nALL DATA OBJECTS\n")
        for obj in sorted(bpy.data.objects, key=lambda item: item.name.casefold()):
            inventory.write(
                f"{obj.type}: {obj.name} | collections={collection_path_for(obj, None)}\n"
            )
    log("========== Z-ANATOMY INVENTORY COMPLETE ==========")
    log(f"Full collection/object inventory: {inventory_path}")
    log(f"Collections listed: {collection_count}; objects listed: {object_count}")
    log("========== END INVENTORY ==========")

def all_collection_descendants(collection):
    yield collection
    for child in collection.children:
        yield from all_collection_descendants(child)


def export_model():
    import bpy

    print_scene_inventory(bpy)

    # Resolve the skeletal system from names present in the loaded template.
    # No collection/object names are hard-coded: candidate names are printed
    # above and matched semantically at runtime.
    candidates = []
    for collection in bpy.data.collections:
        name = collection.name.casefold().strip()
        # Prefer the actual system-level collection over incidental labels
        # such as "bone marrow" or "head of bone" elsewhere in the atlas.
        if "skeletal system" in name:
            score = 100
        elif "skeleton" in name or "squelette" in name or "esqueleto" in name:
            score = 90
        elif "osteolog" in name:
            score = 80
        elif name in {"bone", "bones", "ossa", "ossature"}:
            score = 60
        else:
            score = 0
        if score:
            candidates.append((score, collection))
    candidates.sort(key=lambda pair: (-pair[0], pair[1].name.casefold()))

    selected = set()
    if candidates:
        best_score = candidates[0][0]
        best = [collection for score, collection in candidates if score == best_score]
        log("Detected skeletal system collection: " + ", ".join(c.name for c in best))
        for collection in best:
            for descendant in all_collection_descendants(collection):
                selected.update(descendant.objects)
    else:
        log("No semantically named skeleton collection found; checking actual mesh object names.")
        for obj in bpy.data.objects:
            label = (obj.name + " " + " ".join(c.name for c in obj.users_collection)).casefold()
            if obj.type == "MESH" and any(term in label for term in SKELETON_TERMS):
                selected.add(obj)

    meshes = []
    for obj in selected:
        if obj.type != "MESH":
            continue
        label = obj.name.casefold()
        if any(term in label for term in EXCLUDE_TERMS):
            continue
        # Z-Anatomy names the full left/right bones with .l/.r suffixes.
        # The .i/.j objects are individual anatomical landmarks/surfaces,
        # not complete bones; keep unsuffixed midline bones and .l/.r bones.
        suffix = obj.name.rsplit(".", 1)[-1].casefold() if "." in obj.name else ""
        if suffix and suffix not in {"l", "r"}:
            continue
        meshes.append(obj)

    # If a skeleton-named collection contains subgroups for each bone, retain
    # those individual meshes. Remove all labels and non-skeletal scene content.
    if not meshes:
        raise RuntimeError(
            "Could not identify skeletal mesh objects from the actual collection/object inventory. "
            "No substitute geometry will be generated."
        )

    log(f"Selected {len(meshes)} skeletal mesh object(s) before loose-part split.")
    keep = set(meshes)
    for obj in list(bpy.data.objects):
        if obj.type == "FONT" or obj not in keep:
            bpy.data.objects.remove(obj, do_unlink=True)

    # Z-Anatomy already stores anatomical structures as separate mesh objects.
    # Only split loose parts if the selected system unexpectedly arrived as a
    # single/few merged meshes; avoid thousands of unnecessary mode switches.
    if len(meshes) <= 3:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in list(meshes):
            bpy.ops.object.select_all(action="DESELECT")
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            try:
                bpy.ops.object.mode_set(mode="EDIT")
                bpy.ops.mesh.select_all(action="SELECT")
                bpy.ops.mesh.separate(type="LOOSE")
                bpy.ops.object.mode_set(mode="OBJECT")
            except Exception as exc:
                if bpy.context.object and bpy.context.object.mode != "OBJECT":
                    bpy.ops.object.mode_set(mode="OBJECT")
                log(f"Loose-part split skipped for {obj.name}: {exc}")
    else:
        log(f"Retaining {len(meshes)} source mesh objects as separate bones/structures.")

    bone_objects = [obj for obj in bpy.data.objects if obj.type == "MESH"]
    if len(bone_objects) < 10:
        raise RuntimeError(
            f"Only {len(bone_objects)} mesh objects remain after filtering; "
            "this does not look like an individual-bone skeleton. Refusing export."
        )

    # Remove hidden/disabled objects from export and apply transforms.
    # Explicitly deselect the full scene first: Blender's transform operator
    # acts on every selected object, not only the active bone.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bone_objects:
        obj.hide_render = False
        obj.hide_viewport = False
        obj.hide_set(False)
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.select_set(False)

    out_dir = Path("assets")
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_path = out_dir / "skeleton-raw.glb"
    final_path = out_dir / "skeleton.glb"

    # Iteratively decimate the real source meshes; do not create replacement
    # primitives. Draco compression is applied by glTF Transform afterwards.
    ratios = (0.62, 0.45, 0.32, 0.22, 0.14, 0.09)
    for ratio in ratios:
        for obj in bone_objects:
            for modifier in list(obj.modifiers):
                obj.modifiers.remove(modifier)
            dec = obj.modifiers.new(name="Protiva bone mesh reduction", type="DECIMATE")
            dec.ratio = ratio
            dec.use_collapse_triangulate = True

        bpy.ops.object.select_all(action="DESELECT")
        for obj in bone_objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = bone_objects[0]
        bpy.ops.export_scene.gltf(
            filepath=str(raw_path.resolve()),
            export_format="GLB",
            use_selection=True,
            export_apply=True,
            export_yup=True,
            export_texcoords=False,
            export_normals=True,
            export_materials="EXPORT",
            export_cameras=False,
            export_lights=False,
        )
        if not raw_path.exists():
            raise RuntimeError("Blender did not produce the intermediate GLB.")
        log(f"Decimation ratio {ratio:.2f}: raw GLB {raw_path.stat().st_size} bytes")

        command = [
            "gltf-transform", "draco", str(raw_path.resolve()),
            str(final_path.resolve()), "--method", "edgebreaker",
            "--encode-speed", "5", "--decode-speed", "5",
            "--quantize-position", "14", "--quantize-normal", "10",
            "--quantize-texcoord", "10", "--quantize-color", "8",
        ]
        log("Running Draco compression: " + " ".join(command))
        import subprocess
        subprocess.run(command, check=True)
        size = final_path.stat().st_size
        log(f"Draco GLB size at ratio {ratio:.2f}: {size} bytes")
        if size < 10_000_000:
            raw_path.unlink(missing_ok=True)
            log(f"SUCCESS: {final_path} ({size} bytes), {len(bone_objects)} separate mesh objects.")
            return
    raw_path.unlink(missing_ok=True)
    raise RuntimeError(
        f"Could not reduce Draco GLB below 10 MB; final size={final_path.stat().st_size} bytes. "
        "No oversized asset will be committed."
    )


if __name__ == "__main__":
    if "--prepare" in sys.argv:
        prepare_template()
    else:
        export_model()
