"""Page order tests. Page n is (100 + n) px wide so pages can be identified in the PDF."""
import io
import os
import random

import pytest
from PIL import Image
from pypdf import PdfReader

from modules.image_processor import ImageProcessor
from modules.image_uploader import ImageUploader
from modules.meta_data_manager import MetaDataManager
from modules.web_editor import WebEditor

ROOT_NAME = "TestRoot"
UNIQUE_ID = "abc123"


def page_jpeg(page_number):
    image = Image.new("RGB", (100 + page_number, 200), (200, 200, 200))
    buffer = io.BytesIO()
    image.save(buffer, "JPEG")
    return buffer.getvalue()


def pdf_page_numbers(pdf_path):
    # PDFs are saved at 100 dpi
    return [round(float(page.mediabox.width) * 100 / 72) - 100 for page in PdfReader(pdf_path).pages]


@pytest.fixture
def root(tmp_path):
    root = tmp_path / ROOT_NAME
    root.mkdir()
    return root


def upload_session(root, name, page_count, subfolder="docs"):
    """Store pages as /uploadImage would, in shuffled order"""
    uploader = ImageUploader(str(root))
    uploader._generate_meta_data(f"{ROOT_NAME}/{subfolder}/{name}_1.jpg", UNIQUE_ID)
    mdm = MetaDataManager(UNIQUE_ID, str(root))
    pages = list(range(1, page_count + 1))
    random.Random(0).shuffle(pages)
    for n in pages:
        mdm.save_original_file(f"{name}_{n}.jpg", page_jpeg(n))
    return f"{ROOT_NAME}/{subfolder}/{name}"


def test_session_files_sorts_numerically_and_matches_exactly(tmp_path):
    names = [f"doc_{n}.pdf" for n in (10, 2, 1, 12, 9, 11)]
    decoys = ["doc.pdf", "doc_old.pdf", "docs_1.pdf", "doc_1.jpg", "xdoc_3.pdf"]
    for f in names + decoys:
        (tmp_path / f).write_bytes(b"")
    assert ImageProcessor.session_files(str(tmp_path), "doc", "pdf") == [f"doc_{n}.pdf" for n in (1, 2, 9, 10, 11, 12)]


def test_merge_pdfs_keeps_page_order(root):
    identifier = upload_session(root, "scan", 12)
    ImageProcessor(str(root), document_extracting=False).process_images(identifier, UNIQUE_ID, "MERGE_PDFS")

    out_dir = root / "docs"
    assert pdf_page_numbers(out_dir / "scan.pdf") == list(range(1, 13))
    assert sorted(os.listdir(out_dir)) == ["scan.pdf"]


def test_merge_pdfs_leaves_unrelated_files_alone(root):
    out_dir = root / "docs"
    out_dir.mkdir()
    for existing in ["reports.pdf", "report_old.pdf", "reports_1.pdf", "report_notes.jpg"]:
        (out_dir / existing).write_bytes(b"not mine")

    identifier = upload_session(root, "report", 3)
    ImageProcessor(str(root), document_extracting=False).process_images(identifier, UNIQUE_ID, "MERGE_PDFS")

    assert pdf_page_numbers(out_dir / "report.pdf") == [1, 2, 3]
    for existing in ["reports.pdf", "report_old.pdf", "reports_1.pdf", "report_notes.jpg"]:
        assert (out_dir / existing).read_bytes() == b"not mine"


def test_create_pdfs_converts_only_session_jpgs(root):
    out_dir = root / "docs"
    out_dir.mkdir()
    (out_dir / "scanner_1.jpg").write_bytes(page_jpeg(50))

    identifier = upload_session(root, "scan", 3)
    ImageProcessor(str(root), document_extracting=False).process_images(identifier, UNIQUE_ID, "CREATE_PDFS")

    assert sorted(os.listdir(out_dir)) == ["scan_1.pdf", "scan_2.pdf", "scan_3.pdf", "scanner_1.jpg"]


def test_editor_lists_result_images_in_page_order(root):
    identifier = upload_session(root, "scan", 12)
    ImageProcessor(str(root), document_extracting=False).process_images(identifier, UNIQUE_ID, "MERGE_PDFS")

    images = WebEditor(str(root)).get_result_images(UNIQUE_ID)
    assert [image["name"] for image in images] == [f"scan_{n}.jpg" for n in range(1, 13)]
